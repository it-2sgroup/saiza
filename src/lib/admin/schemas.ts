// Client-safe: ONE schema per form, used twice — by the form in the browser
// (instant Vietnamese messages next to each field, before anything is sent)
// and by the Server Action (the real check; the browser can be bypassed).
// Because both sides import the same object, the rules can never drift apart.
import { z } from "zod";

/** Result every admin content form action returns to useActionState. */
export type FormState = {
  error: string | null;
  fieldErrors?: Record<string, string>;
  success?: boolean;
  /** Where the form should go after a successful save. */
  redirectTo?: string;
};

export const INITIAL_FORM_STATE: FormState = { error: null };

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} tối đa ${max.toLocaleString("vi-VN")} ký tự.`)
    .transform((v) => (v === "" ? null : v));

const requiredText = (max: number, missing: string, label: string) =>
  z
    .string()
    .trim()
    .min(1, missing)
    .max(max, `${label} tối đa ${max.toLocaleString("vi-VN")} ký tự.`);

const longText = (max: number, label: string) =>
  z.string().trim().max(max, `${label} tối đa ${max.toLocaleString("vi-VN")} ký tự.`);

// ---------------------------------------------------------------- Tin tức

export const newsSchema = z.object({
  title: requiredText(200, "Vui lòng nhập tiêu đề bài viết.", "Tiêu đề"),
  tag: optionalText(60, "Danh mục"),
  cover_image: z
    .string()
    .trim()
    .refine((v) => v === "" || isHttpsUrl(v), "Ảnh bìa phải là đường dẫn đầy đủ bắt đầu bằng https://")
    .transform((v) => (v === "" ? null : v)),
  excerpt: longText(400, "Mô tả ngắn"),
  body: requiredText(100_000, "Vui lòng nhập nội dung bài viết.", "Nội dung"),
  publish: z.boolean(),
});

export type NewsInput = z.input<typeof newsSchema>;
export const NEWS_FIELDS = ["title", "tag", "cover_image", "excerpt", "body"] as const;

// ------------------------------------------------------------- Tuyển dụng

export const jobSchema = z.object({
  title: requiredText(200, "Vui lòng nhập tên vị trí tuyển dụng.", "Tên vị trí"),
  department: optionalText(120, "Phòng ban"),
  location: optionalText(120, "Địa điểm"),
  employment_type: optionalText(120, "Hình thức"),
  salary_note: optionalText(120, "Mức lương"),
  description: requiredText(50_000, "Vui lòng nhập mô tả công việc.", "Mô tả công việc"),
  requirements: longText(50_000, "Yêu cầu ứng viên"),
  benefits: longText(50_000, "Quyền lợi"),
  publish: z.boolean(),
});

export type JobInput = z.input<typeof jobSchema>;
export const JOB_FIELDS = [
  "title",
  "department",
  "location",
  "employment_type",
  "salary_note",
  "description",
  "requirements",
  "benefits",
] as const;

// --------------------------------------------------------------- Sản phẩm

const productShort = (label: string) => optionalText(200, label);
const productLong = (label: string) => optionalText(10_000, label);

export const productSchema = z.object({
  brand: z
    .string()
    .trim()
    .max(80, "Thương hiệu tối đa 80 ký tự.")
    .transform((v) => v || "SAIZA"),
  tag_vi: longText(80, "Nhãn (VI)"),
  tag_en: longText(80, "Nhãn (EN)"),
  name_vi: requiredText(200, "Vui lòng nhập tên sản phẩm tiếng Việt.", "Tên sản phẩm (VI)"),
  name_en: requiredText(200, "Vui lòng nhập tên sản phẩm tiếng Anh.", "Tên sản phẩm (EN)"),
  desc_short_vi: longText(600, "Mô tả ngắn (VI)"),
  desc_short_en: longText(600, "Mô tả ngắn (EN)"),
  desc_long_vi: longText(10_000, "Mô tả đầy đủ (VI)"),
  desc_long_en: longText(10_000, "Mô tả đầy đủ (EN)"),
  features_vi: productLong("Tính năng (VI)"),
  features_en: productLong("Tính năng (EN)"),
  volume: optionalText(60, "Dung tích"),
  price_label_vi: productShort("Giá (VI)"),
  price_label_en: productShort("Giá (EN)"),
  product_type_vi: productShort("Đặc điểm sản phẩm (VI)"),
  product_type_en: productShort("Đặc điểm sản phẩm (EN)"),
  form_vi: productShort("Hình thức sản phẩm (VI)"),
  form_en: productShort("Hình thức sản phẩm (EN)"),
  shelf_life_vi: productShort("Hạn sử dụng (VI)"),
  shelf_life_en: productShort("Hạn sử dụng (EN)"),
  scent_vi: productShort("Mùi hương (VI)"),
  scent_en: productShort("Mùi hương (EN)"),
  ingredients_vi: productLong("Thành phần (VI)"),
  ingredients_en: productLong("Thành phần (EN)"),
  usage_vi: productLong("Hướng dẫn sử dụng (VI)"),
  usage_en: productLong("Hướng dẫn sử dụng (EN)"),
  notes_vi: productLong("Lưu ý (VI)"),
  notes_en: productLong("Lưu ý (EN)"),
});

export type ProductInput = z.input<typeof productSchema>;
export const PRODUCT_FIELDS = Object.keys(productSchema.shape) as (keyof ProductInput)[];

export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024;
const PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * The picture is checked apart from the schema because it is a File, not
 * text. The server checks the real bytes again (sniffImage) — the type a
 * browser reports can be faked.
 */
export function productImageError(
  file: { size: number; type: string } | null,
  required: boolean,
): string | null {
  if (!file || file.size === 0) return required ? "Vui lòng chọn ảnh sản phẩm." : null;
  if (!PRODUCT_IMAGE_TYPES.includes(file.type)) return "Chỉ nhận ảnh JPEG, PNG hoặc WEBP.";
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) return "Ảnh tối đa 5MB.";
  return null;
}

// ---------------------------------------------------------------- helpers

/** Row ids sent by a list's bulk/inline actions: 1–200 short, non-empty strings. */
export const idListSchema = z.array(z.string().trim().min(1).max(64)).min(1).max(200);

/** Plain object of the named text fields (missing → "") plus the publish box. */
export function readFormFields<K extends string>(
  formData: FormData,
  fields: readonly K[],
  withPublish = false,
): Record<K, string> & { publish?: boolean } {
  const out: Record<string, string | boolean> = {};
  for (const key of fields) {
    const value = formData.get(key);
    out[key] = typeof value === "string" ? value : "";
  }
  if (withPublish) out.publish = formData.get("publish") === "on";
  return out as Record<K, string> & { publish?: boolean };
}

/** First message per field, keyed by field name, for showing under inputs. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** The FormState for a failed validation: a summary plus per-field messages. */
export function invalidState(error: z.ZodError): FormState {
  const fieldErrors = fieldErrorsOf(error);
  const count = Object.keys(fieldErrors).length;
  return {
    error: count > 1 ? `Còn ${count} mục cần sửa — xem thông báo dưới từng ô.` : (Object.values(fieldErrors)[0] ?? "Dữ liệu chưa hợp lệ."),
    fieldErrors,
  };
}
