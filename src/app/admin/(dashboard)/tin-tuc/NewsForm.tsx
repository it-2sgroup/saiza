"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import type { NewsPost } from "@/lib/admin/types";
import { INITIAL_FORM_STATE, NEWS_FIELDS, newsSchema, readFormFields, type FormState } from "@/lib/admin/schemas";
import { Btn, btnClasses, cardClasses, inputClasses, textareaClasses } from "../controls";
import { AutosaveNote, DraftBanner, Field, fieldProps, useFormDraft, useValidatedForm } from "../formKit";

type NewsFormProps = {
  // Computed server-side (a DB-backed role capability) and passed down as a
  // plain boolean.
  allowPublish: boolean;
  post?: NewsPost;
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
};

export function NewsForm({ allowPublish, post, action }: NewsFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const draft = useFormDraft(formRef, `news:${post?.id ?? "new"}`);
  const { errors, onSubmit, onInput } = useValidatedForm({
    schema: newsSchema,
    toInput: (fd) => readFormFields(fd, NEWS_FIELDS, true),
    state,
    formAction,
    successMessage: "Đã lưu bài viết.",
    onSuccess: draft.clear,
  });
  const previewHref = post?.status === "published" ? `/tin-tuc/${post.slug}` : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onInput} noValidate className="flex max-w-[820px] flex-col gap-5">
      <DraftBanner offer={draft.offer} onRestore={draft.restore} onDiscard={draft.discard} />

      <div className={`${cardClasses} flex flex-col gap-5 p-6`}>
        <Field name="title" label="Tiêu đề" required errors={errors}>
          <input {...fieldProps("title", errors)} defaultValue={post?.title} className={inputClasses} />
        </Field>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field name="tag" label="Danh mục" hint="Ví dụ: Sản phẩm, Doanh nghiệp…" errors={errors}>
            <input {...fieldProps("tag", errors)} defaultValue={post?.tag ?? ""} className={inputClasses} />
          </Field>
          <Field name="cover_image" label="Ảnh bìa (đường dẫn)" hint="Dán đường dẫn ảnh bắt đầu bằng https://" errors={errors}>
            <input {...fieldProps("cover_image", errors)} type="url" inputMode="url" defaultValue={post?.cover_image ?? ""} className={inputClasses} />
          </Field>
        </div>
        <Field name="excerpt" label="Mô tả ngắn" hint="1–2 câu hiện dưới tiêu đề ở danh sách tin." errors={errors}>
          <textarea {...fieldProps("excerpt", errors)} rows={2} defaultValue={post?.excerpt} className={textareaClasses} />
        </Field>
        <Field name="body" label="Nội dung" required errors={errors}>
          <textarea {...fieldProps("body", errors)} rows={14} defaultValue={post?.body} className={textareaClasses} />
        </Field>
      </div>

      <div className={`${cardClasses} flex flex-col gap-2 p-5`}>
        {allowPublish ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-ink">
            <input type="checkbox" name="publish" defaultChecked={post?.status === "published"} className="admin-checkbox" />
            Xuất bản công khai trên website
          </label>
        ) : (
          <p className="text-sm text-ink-2">Bài viết sẽ được lưu ở trạng thái nháp, chờ Biên tập viên hoặc Quản trị duyệt xuất bản.</p>
        )}
        {previewHref ? (
          <a href={previewHref} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-medium text-accent hover:underline">
            Xem trước trên website ↗
          </a>
        ) : post ? (
          <p className="text-xs text-ink-2">Bài đang là nháp nên chưa xem được trên website.</p>
        ) : null}
      </div>

      {state.error && state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Btn type="submit" variant="primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu bài viết"}
        </Btn>
        <Link href="/admin/tin-tuc" className={btnClasses("ghost")}>
          Huỷ
        </Link>
        <AutosaveNote />
      </div>
    </form>
  );
}
