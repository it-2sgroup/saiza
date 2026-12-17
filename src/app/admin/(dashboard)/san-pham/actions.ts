"use server";

import { revalidatePath } from "next/cache";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordAuditLog } from "@/lib/admin/audit";
import { uniqueSlug } from "@/lib/admin/slug";
import { sniffImage } from "@/lib/admin/imageSniff";
import { CONTENT_TAGS, invalidateContent } from "@/lib/content/cacheTags";
import {
  MAX_PRODUCT_IMAGE_BYTES,
  PRODUCT_FIELDS,
  idListSchema,
  invalidState,
  productSchema,
  readFormFields,
  type FormState,
} from "@/lib/admin/schemas";

/** @deprecated kept as an alias so older imports still type-check. */
export type ProductFormState = FormState;

function afterProductChange() {
  revalidatePath("/admin/san-pham");
  revalidatePath("/", "layout");
  invalidateContent(CONTENT_TAGS.products);
}

type UploadResult = { error: string } | { url: string };

async function uploadProductImage(admin: ReturnType<typeof createAdminClient>, id: string, file: File): Promise<UploadResult> {
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) return { error: "Ảnh tối đa 5MB." };
  // The real bytes decide the type (same check as Hình ảnh): a renamed
  // HTML/SVG file must never land in the public bucket as a "product photo".
  const sniffed = await sniffImage(file);
  if (!sniffed) return { error: "Chỉ nhận ảnh JPEG, PNG hoặc WEBP." };

  const path = `products/${id}.${sniffed.ext}`;
  const { error: uploadError } = await admin.storage
    .from("site-images")
    .upload(path, file, { upsert: true, contentType: sniffed.type });
  if (uploadError) return { error: `Không tải lên được: ${uploadError.message}` };

  const { data } = admin.storage.from("site-images").getPublicUrl(path);
  return { url: `${data.publicUrl}?t=${Date.now()}` };
}

function imageFrom(formData: FormData): File | null {
  const file = formData.get("image");
  return file instanceof File && file.size > 0 ? file : null;
}

export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return { error: "Bạn không có quyền thực hiện." };

  const parsed = productSchema.safeParse(readFormFields(formData, PRODUCT_FIELDS));
  if (!parsed.success) return invalidState(parsed.error);

  const file = imageFrom(formData);
  if (!file) return { error: "Vui lòng chọn ảnh sản phẩm.", fieldErrors: { image: "Vui lòng chọn ảnh sản phẩm." } };

  const admin = createAdminClient();
  const id = crypto.randomUUID();

  const uploadResult = await uploadProductImage(admin, id, file);
  if ("error" in uploadResult) return { error: uploadResult.error, fieldErrors: { image: uploadResult.error } };

  const { count } = await admin.from("products").select("id", { count: "exact", head: true });

  const { error } = await admin.from("products").insert({
    id,
    slug: uniqueSlug(parsed.data.name_vi),
    image_url: uploadResult.url,
    sort_order: (count ?? 0) + 1,
    updated_by: session.profile.id,
    ...parsed.data,
  });
  if (error) return { error: `Không lưu được: ${error.message}` };

  await recordAuditLog({ actorId: session.profile.id, action: "product_created", targetTable: "products", targetId: id });

  afterProductChange();
  return { error: null, success: true, redirectTo: "/admin/san-pham" };
}

export async function updateProduct(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canPublish) return { error: "Bạn không có quyền thực hiện." };

  const parsed = productSchema.safeParse(readFormFields(formData, PRODUCT_FIELDS));
  if (!parsed.success) return invalidState(parsed.error);

  const admin = createAdminClient();
  const update: Record<string, unknown> = {
    ...parsed.data,
    updated_by: session.profile.id,
    updated_at: new Date().toISOString(),
  };

  const file = imageFrom(formData);
  if (file) {
    const uploadResult = await uploadProductImage(admin, id, file);
    if ("error" in uploadResult) return { error: uploadResult.error, fieldErrors: { image: uploadResult.error } };
    update.image_url = uploadResult.url;
  }

  const { error } = await admin.from("products").update(update).eq("id", id);
  if (error) return { error: `Không lưu được: ${error.message}` };

  await recordAuditLog({ actorId: session.profile.id, action: "product_updated", targetTable: "products", targetId: id });

  afterProductChange();
  return { error: null, success: true, redirectTo: "/admin/san-pham" };
}

export async function deleteProducts(ids: string[]): Promise<{ error: string | null }> {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canDelete) return { error: "Bạn không có quyền xoá." };
  const parsedIds = idListSchema.safeParse(ids);
  if (!parsedIds.success) return { error: "Yêu cầu không hợp lệ." };

  const admin = createAdminClient();
  const { error } = await admin.from("products").delete().in("id", parsedIds.data);
  if (error) return { error: "Không xoá được. Vui lòng thử lại." };

  await Promise.all(
    parsedIds.data.map((id) =>
      recordAuditLog({ actorId: session.profile.id, action: "product_deleted", targetTable: "products", targetId: id }),
    ),
  );

  afterProductChange();
  return { error: null };
}
