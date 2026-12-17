"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { uniqueSlug } from "@/lib/admin/slug";
import { recordAuditLog } from "@/lib/admin/audit";
import { CONTENT_TAGS, invalidateContent } from "@/lib/content/cacheTags";
import {
  JOB_FIELDS,
  idListSchema,
  invalidState,
  jobSchema,
  readFormFields,
  type FormState,
} from "@/lib/admin/schemas";
import type { JobStatus } from "@/lib/admin/types";

/** @deprecated kept as an alias so older imports still type-check. */
export type JobFormState = FormState;

const JOB_STATUSES: JobStatus[] = ["draft", "open", "closed"];

function afterJobChange() {
  revalidatePath("/admin/tuyen-dung");
  revalidatePath("/tuyen-dung");
  invalidateContent(CONTENT_TAGS.jobs);
}

async function saveJob(id: string | null, formData: FormData): Promise<FormState> {
  const session = await getMyCapabilities();
  if (!session) return { error: "Bạn cần đăng nhập lại." };
  if (!session.caps.canContent) return { error: "Bạn không có quyền thực hiện." };

  const parsed = jobSchema.safeParse(readFormFields(formData, JOB_FIELDS, true));
  if (!parsed.success) return invalidState(parsed.error);
  const { publish, ...fields } = parsed.data;

  const supabase = await createClient();

  if (id === null) {
    const status: JobStatus = publish && session.caps.canPublish ? "open" : "draft";
    const { error } = await supabase.from("job_posts").insert({
      slug: uniqueSlug(fields.title),
      ...fields,
      status,
      author_id: session.profile.id,
      published_at: status === "open" ? new Date().toISOString() : null,
    });
    if (error) return { error: `Không lưu được: ${error.message}` };
  } else {
    const { data: existing } = await supabase.from("job_posts").select("status, published_at").eq("id", id).maybeSingle();
    // Someone with publish rights chooses open/draft with the checkbox, and a
    // closed job stays closed unless they tick "Mở tuyển". Without publish
    // rights the edit goes back to draft for review, as it always did.
    let status: JobStatus;
    if (session.caps.canPublish) status = publish ? "open" : existing?.status === "closed" ? "closed" : "draft";
    else status = "draft";
    const { error } = await supabase
      .from("job_posts")
      .update({
        ...fields,
        status,
        published_at: existing?.published_at ?? (status === "open" ? new Date().toISOString() : null),
      })
      .eq("id", id);
    if (error) return { error: `Không lưu được: ${error.message}` };
  }

  afterJobChange();
  return { error: null, success: true, redirectTo: "/admin/tuyen-dung" };
}

export async function createJobPost(_prev: FormState, formData: FormData): Promise<FormState> {
  return saveJob(null, formData);
}

export async function updateJobPost(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  return saveJob(id, formData);
}

/**
 * Open / close / move back to draft — the list's "Ngừng tuyển" button, its
 * "Hoàn tác" undo and the bulk bar. Publish rights required, as before.
 */
export async function setJobStatus(ids: string[], status: JobStatus): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return { error: "Bạn không có quyền đổi trạng thái tin tuyển dụng." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success || !JOB_STATUSES.includes(status)) return { error: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  if (status === "open") {
    await supabase
      .from("job_posts")
      .update({ published_at: new Date().toISOString() })
      .in("id", parsedIds.data)
      .is("published_at", null);
  }
  const { error } = await supabase.from("job_posts").update({ status }).in("id", parsedIds.data);
  if (error) return { error: "Không đổi được trạng thái. Vui lòng thử lại." };

  afterJobChange();
  return { error: null };
}

export async function deleteJobPosts(ids: string[]): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canDelete) return { error: "Bạn không có quyền xoá." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success) return { error: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  const { error } = await supabase.from("job_posts").delete().in("id", parsedIds.data);
  if (error) return { error: "Không xoá được. Vui lòng thử lại." };

  await Promise.all(
    parsedIds.data.map((id) =>
      recordAuditLog({ actorId: session.profile.id, action: "job_post_deleted", targetTable: "job_posts", targetId: id }),
    ),
  );

  afterJobChange();
  return { error: null };
}
