"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { idListSchema } from "@/lib/admin/schemas";
import type { ContactStatus } from "@/lib/admin/types";

const STATUSES: ContactStatus[] = ["new", "contacted", "archived"];

/**
 * Sets the status of one or many contact requests — the inline select, its
 * "Hoàn tác" undo, and the bulk "Đánh dấu đã liên hệ" / "Lưu trữ" buttons.
 * Every status is reversible, so the UI changes optimistically and offers an
 * undo instead of asking "are you sure?".
 */
export async function setSubmissionStatus(ids: string[], status: ContactStatus): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canViewInbox) return { error: "Bạn không có quyền xem hộp thư liên hệ." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success || !STATUSES.includes(status)) return { error: "Yêu cầu không hợp lệ." };

  const supabase = await createClient();
  const { error } = await supabase.from("contact_submissions").update({ status }).in("id", parsedIds.data);
  if (error) return { error: "Không cập nhật được. Vui lòng thử lại." };

  revalidatePath("/admin/lien-he");
  revalidatePath("/admin");
  return { error: null };
}
