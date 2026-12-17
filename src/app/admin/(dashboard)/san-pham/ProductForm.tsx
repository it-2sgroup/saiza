"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import {
  INITIAL_FORM_STATE,
  PRODUCT_FIELDS,
  productImageError,
  productSchema,
  readFormFields,
  type FormState,
} from "@/lib/admin/schemas";
import { Btn, btnClasses, cardClasses, inputClasses, textareaClasses } from "../controls";
import { AutosaveNote, DraftBanner, Field, fieldProps, useFormDraft, useValidatedForm } from "../formKit";

type ProductRow = {
  id: string;
  slug: string;
  image_url: string;
  brand: string;
  tag_vi: string;
  tag_en: string;
  name_vi: string;
  name_en: string;
  desc_short_vi: string;
  desc_short_en: string;
  desc_long_vi: string;
  desc_long_en: string;
  features_vi: string | null;
  features_en: string | null;
  volume: string | null;
  price_label_vi: string | null;
  price_label_en: string | null;
  product_type_vi: string | null;
  product_type_en: string | null;
  form_vi: string | null;
  form_en: string | null;
  shelf_life_vi: string | null;
  shelf_life_en: string | null;
  scent_vi: string | null;
  scent_en: string | null;
  ingredients_vi: string | null;
  ingredients_en: string | null;
  usage_vi: string | null;
  usage_en: string | null;
  notes_vi: string | null;
  notes_en: string | null;
};

type ProductFormProps = {
  product?: ProductRow;
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
};

function BilingualRow({
  label,
  nameVi,
  nameEn,
  defaultVi,
  defaultEn,
  textarea,
  rows,
  errors,
  required,
  hint,
}: {
  label: string;
  nameVi: string;
  nameEn: string;
  defaultVi?: string | null;
  defaultEn?: string | null;
  textarea?: boolean;
  rows?: number;
  errors: Record<string, string>;
  required?: boolean;
  hint?: string;
}) {
  const render = (name: string, value?: string | null) =>
    textarea ? (
      <textarea {...fieldProps(name, errors)} rows={rows} defaultValue={value ?? ""} className={textareaClasses} />
    ) : (
      <input {...fieldProps(name, errors)} defaultValue={value ?? ""} className={inputClasses} />
    );
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field name={nameVi} label={`${label} — Tiếng Việt`} required={required} hint={hint} errors={errors}>
        {render(nameVi, defaultVi)}
      </Field>
      <Field name={nameEn} label={`${label} — English`} required={required} errors={errors}>
        {render(nameEn, defaultEn)}
      </Field>
    </div>
  );
}

export function ProductForm({ product, action }: ProductFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const draft = useFormDraft(formRef, `product:${product?.id ?? "new"}`);
  const { errors, onSubmit, onInput } = useValidatedForm({
    schema: productSchema,
    toInput: (fd) => readFormFields(fd, PRODUCT_FIELDS),
    state,
    formAction,
    successMessage: "Đã lưu sản phẩm.",
    onSuccess: draft.clear,
    extraCheck: (fd): Record<string, string> => {
      const file = fd.get("image");
      const message = productImageError(file instanceof File ? file : null, !product);
      return message ? { image: message } : {};
    },
  });
  const row = (props: Omit<Parameters<typeof BilingualRow>[0], "errors" | "defaultVi" | "defaultEn">) => (
    <BilingualRow
      {...props}
      errors={errors}
      defaultVi={product?.[props.nameVi as keyof ProductRow] as string | null | undefined}
      defaultEn={product?.[props.nameEn as keyof ProductRow] as string | null | undefined}
    />
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onInput} noValidate className="flex max-w-[880px] flex-col gap-5">
      <DraftBanner offer={draft.offer} onRestore={draft.restore} onDiscard={draft.discard} />

      <section className={`${cardClasses} flex flex-col gap-5 p-6`} aria-labelledby="product-basic">
        <h2 id="product-basic" className="text-[15px] font-semibold text-ink">
          Thông tin chính
        </h2>
        <Field
          name="image"
          label={product ? "Ảnh sản phẩm (để trống nếu không đổi)" : "Ảnh sản phẩm"}
          required={!product}
          hint="JPEG, PNG hoặc WEBP, tối đa 5MB. Nên dùng ảnh nền trong suốt hoặc nền trắng."
          errors={errors}
        >
          <div className="flex items-center gap-4">
            {product && (
              <div className="flex aspect-square w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-wash">
                {/* eslint-disable-next-line @next/next/no-img-element -- Storage/arbitrary host */}
                <img src={product.image_url} alt="Ảnh hiện tại" className="h-full w-full object-contain" />
              </div>
            )}
            <input
              {...fieldProps("image", errors)}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className={`${inputClasses} py-2 file:mr-3 file:rounded-md file:border-0 file:bg-wash file:px-3 file:py-1 file:text-sm file:font-medium file:text-accent`}
            />
          </div>
        </Field>
        {row({ label: "Tên sản phẩm", nameVi: "name_vi", nameEn: "name_en", required: true })}
        {row({ label: "Nhãn", nameVi: "tag_vi", nameEn: "tag_en", hint: "Chữ nhỏ hiện phía trên tên, ví dụ “Bán chạy”." })}
        {row({ label: "Mô tả ngắn", nameVi: "desc_short_vi", nameEn: "desc_short_en", textarea: true, rows: 2 })}
        {row({ label: "Mô tả đầy đủ", nameVi: "desc_long_vi", nameEn: "desc_long_en", textarea: true, rows: 4 })}
      </section>

      <section className={`${cardClasses} flex flex-col gap-5 p-6`} aria-labelledby="product-detail">
        <div className="flex flex-col gap-1">
          <h2 id="product-detail" className="text-[15px] font-semibold text-ink">
            Trang chi tiết sản phẩm
          </h2>
          <p className="text-[13px] text-ink-2">Để trống mục nào thì mục đó tự ẩn trên trang chi tiết.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field name="brand" label="Thương hiệu" errors={errors}>
            <input {...fieldProps("brand", errors)} defaultValue={product?.brand ?? "SAIZA"} className={inputClasses} />
          </Field>
          <Field name="volume" label="Dung tích" hint="Ví dụ: 500ml" errors={errors}>
            <input {...fieldProps("volume", errors)} defaultValue={product?.volume ?? ""} className={inputClasses} />
          </Field>
        </div>
        {row({ label: "Giá (hiển thị)", nameVi: "price_label_vi", nameEn: "price_label_en" })}
        {row({ label: "Tính năng", nameVi: "features_vi", nameEn: "features_en", textarea: true, rows: 3, hint: "Mỗi dòng một tính năng." })}

        <h3 className="-mb-1 text-[13px] font-semibold text-ink-2">Bảng thông số</h3>
        {row({ label: "Đặc điểm sản phẩm", nameVi: "product_type_vi", nameEn: "product_type_en" })}
        {row({ label: "Hình thức sản phẩm", nameVi: "form_vi", nameEn: "form_en" })}
        {row({ label: "Hạn sử dụng", nameVi: "shelf_life_vi", nameEn: "shelf_life_en" })}
        {row({ label: "Mùi hương", nameVi: "scent_vi", nameEn: "scent_en" })}
        {row({ label: "Thành phần", nameVi: "ingredients_vi", nameEn: "ingredients_en", textarea: true, rows: 2 })}
        {row({ label: "Hướng dẫn sử dụng", nameVi: "usage_vi", nameEn: "usage_en", textarea: true, rows: 4, hint: "Mỗi dòng một bước." })}
        {row({ label: "Lưu ý", nameVi: "notes_vi", nameEn: "notes_en", textarea: true, rows: 3, hint: "Mỗi dòng một mục." })}
      </section>

      {product && (
        <a href={`/san-pham/${product.slug}`} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-medium text-accent hover:underline">
          Xem trước trên website ↗
        </a>
      )}

      {state.error && state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Btn type="submit" variant="primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu sản phẩm"}
        </Btn>
        <Link href="/admin/san-pham" className={btnClasses("ghost")}>
          Huỷ
        </Link>
        <AutosaveNote />
      </div>
    </form>
  );
}
