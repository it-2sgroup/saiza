"use server";

import { revalidatePath } from "next/cache";
import { CONTENT_TAGS, invalidateContent } from "@/lib/content/cacheTags";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { canPublish } from "@/lib/admin/permissions";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/admin/audit";
import {
  configKeysForPrefixCheck,
  isSafeHttpsUrl,
  isUrlConfigKey,
  isValidConfigKey,
  isValidGroupPrefix,
} from "@/lib/admin/contentKeys";

export type ConfigGroupFormState = { error: string | null; success: boolean };

export async function saveConfigGroup(keys: string[], _prev: ConfigGroupFormState, formData: FormData): Promise<ConfigGroupFormState> {
  const profile = await getCurrentProfile();
  if (!profile || !(await canPublish(profile.role))) return { error: "Bạn không có quyền thực hiện.", success: false };

  if (!Array.isArray(keys) || keys.length === 0 || !keys.every(isValidConfigKey)) {
    return { error: "Cấu hình không hợp lệ, tải lại trang rồi thử lại.", success: false };
  }

  const now = new Date().toISOString();
  const rows = keys.map((key) => ({
    key,
    value: String(formData.get(key) ?? "").trim().slice(0, 2000),
    updated_by: profile.id,
    updated_at: now,
  }));
  const badUrl = rows.find((r) => isUrlConfigKey(r.key) && !isSafeHttpsUrl(r.value));
  if (badUrl) return { error: "Đường dẫn phải bắt đầu bằng https://", success: false };

  const admin = createAdminClient();

  const { error } = await admin.from("site_config").upsert(rows);
  if (error) return { error: `Không lưu được: ${error.message}`, success: false };

  await recordAuditLog({
    actorId: profile.id,
    action: "site_config_group_saved",
    targetTable: "site_config",
    metadata: { keys },
  });

  revalidatePath("/", "layout");
  invalidateContent(CONTENT_TAGS.config);
  revalidatePath("/admin/lien-ket");

  return { error: null, success: true };
}

export async function resetConfigGroup(prefix: string): Promise<{ error: string | null }> {
  const profile = await getCurrentProfile();
  if (!profile || !(await canPublish(profile.role))) return { error: "Bạn không có quyền thực hiện." };
  if (!isValidGroupPrefix(prefix, configKeysForPrefixCheck())) return { error: "Nhóm cấu hình không hợp lệ." };

  const admin = createAdminClient();
  const { error } = await admin.from("site_config").delete().like("key", `${prefix}.%`);
  if (error) return { error: `Không khôi phục được: ${error.message}` };

  await recordAuditLog({
    actorId: profile.id,
    action: "site_config_group_reset",
    targetTable: "site_config",
    metadata: { prefix },
  });

  revalidatePath("/", "layout");
  invalidateContent(CONTENT_TAGS.config);
  revalidatePath("/admin/lien-ket");

  return { error: null };
}
