"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { uniqueSlug } from "@/lib/admin/slug";
import { recordAuditLog } from "@/lib/admin/audit";
import { CONTENT_TAGS, invalidateContent } from "@/lib/content/cacheTags";
import {
  NEWS_FIELDS,
  idListSchema,
  invalidState,
  newsSchema,
  readFormFields,
  type FormState,
} from "@/lib/admin/schemas";
import type { PostStatus } from "@/lib/admin/types";

/** @deprecated kept as an alias so older imports still type-check. */
export type NewsFormState = FormState;

function afterNewsChange() {
  revalidatePath("/admin/tin-tuc");
  revalidatePath("/tin-tuc");
  invalidateContent(CONTENT_TAGS.news);
}

async function saveNews(id: string | null, formData: FormData): Promise<FormState> {
  const session = await getMyCapabilities();
  if (!session) return { error: "Bạn cần đăng nhập lại." };
  if (!session.caps.canContent) return { error: "Bạn không có quyền thực hiện." };

  const parsed = newsSchema.safeParse(readFormFields(formData, NEWS_FIELDS, true));
  if (!parsed.success) return invalidState(parsed.error);
  const { publish, ...fields } = parsed.data;

  // Without publish rights the post is always saved as a draft, whatever the
  // form sent — RLS enforces the same, but the action must not rely on it.
  const status: PostStatus = publish && session.caps.canPublish ? "published" : "draft";
  const supabase = await createClient();

  if (id === null) {
    const { error } = await supabase.from("news_posts").insert({
      slug: uniqueSlug(fields.title),
      ...fields,
      status,
      author_id: session.profile.id,
      published_at: status === "published" ? new Date().toISOString() : null,
    });
    if (error) return { error: `Không lưu được: ${error.message}` };
  } else {
    const { data: existing } = await supabase.from("news_posts").select("published_at").eq("id", id).maybeSingle();
    const { error } = await supabase
      .from("news_posts")
      .update({
        ...fields,
        status,
        // Keep the original publish date across re-saves and unpublishing;
        // the public site only shows status = "published" anyway.
        published_at: existing?.published_at ?? (status === "published" ? new Date().toISOString() : null),
      })
      .eq("id", id);
    if (error) return { error: `Không lưu được: ${error.message}` };
  }

  afterNewsChange();
  return { error: null, success: true, redirectTo: "/admin/tin-tuc" };
}

export async function createNewsPost(_prev: FormState, formData: FormData): Promise<FormState> {
  return saveNews(null, formData);
}

export async function updateNewsPost(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return saveNews(id, formData);
}

/**
 * Publish / unpublish one or more posts (used by the list's inline toggle,
 * its "Hoàn tác" undo and the bulk bar). Unpublishing keeps published_at, so
 * undoing it restores the post exactly as it was, original date included.
 */
export async function setNewsStatus(ids: string[], status: PostStatus): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return { error: "Bạn không có quyền xuất bản." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success || (status !== "draft" && status !== "published")) return { error: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  if (status === "published") {
    // Only posts that never had a publish date get "now"; the rest keep theirs.
    const { error: e1 } = await supabase
      .from("news_posts")
      .update({ status, published_at: new Date().toISOString() })
      .in("id", parsedIds.data)
      .is("published_at", null);
    const { error: e2 } = await supabase.from("news_posts").update({ status }).in("id", parsedIds.data);
    if (e1 || e2) return { error: "Không đổi được trạng thái. Vui lòng thử lại." };
  } else {
    const { error } = await supabase.from("news_posts").update({ status }).in("id", parsedIds.data);
    if (error) return { error: "Không đổi được trạng thái. Vui lòng thử lại." };
  }

  afterNewsChange();
  return { error: null };
}

export async function deleteNewsPosts(ids: string[]): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canDelete) return { error: "Bạn không có quyền xoá." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success) return { error: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  const { error } = await supabase.from("news_posts").delete().in("id", parsedIds.data);
  if (error) return { error: "Không xoá được. Vui lòng thử lại." };

  await Promise.all(
    parsedIds.data.map((id) =>
      recordAuditLog({ actorId: session.profile.id, action: "news_post_deleted", targetTable: "news_posts", targetId: id }),
    ),
  );

  afterNewsChange();
  return { error: null };
}
