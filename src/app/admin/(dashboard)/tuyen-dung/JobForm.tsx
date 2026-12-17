"use client";

import Link from "next/link";
import { useActionState, useRef } from "react";
import type { JobPost } from "@/lib/admin/types";
import { INITIAL_FORM_STATE, JOB_FIELDS, jobSchema, readFormFields, type FormState } from "@/lib/admin/schemas";
import { Btn, btnClasses, cardClasses, inputClasses, textareaClasses } from "../controls";
import { AutosaveNote, DraftBanner, Field, fieldProps, useFormDraft, useValidatedForm } from "../formKit";

type JobFormProps = {
  // Computed server-side (a DB-backed role capability) and passed down as a
  // plain boolean.
  allowPublish: boolean;
  job?: JobPost;
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
};

export function JobForm({ allowPublish, job, action }: JobFormProps) {
  const [state, formAction, pending] = useActionState(action, INITIAL_FORM_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const draft = useFormDraft(formRef, `job:${job?.id ?? "new"}`);
  const { errors, onSubmit, onInput } = useValidatedForm({
    schema: jobSchema,
    toInput: (fd) => readFormFields(fd, JOB_FIELDS, true),
    state,
    formAction,
    successMessage: "Đã lưu tin tuyển dụng.",
    onSuccess: draft.clear,
  });
  const previewHref = job?.status === "open" ? `/tuyen-dung/${job.slug}` : null;

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onInput} noValidate className="flex max-w-[820px] flex-col gap-5">
      <DraftBanner offer={draft.offer} onRestore={draft.restore} onDiscard={draft.discard} />

      <div className={`${cardClasses} flex flex-col gap-5 p-6`}>
        <Field name="title" label="Vị trí tuyển dụng" required errors={errors}>
          <input {...fieldProps("title", errors)} defaultValue={job?.title} className={inputClasses} />
        </Field>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field name="department" label="Phòng ban" errors={errors}>
            <input {...fieldProps("department", errors)} defaultValue={job?.department ?? ""} className={inputClasses} />
          </Field>
          <Field name="location" label="Địa điểm" hint="TP.HCM, Đà Nẵng…" errors={errors}>
            <input {...fieldProps("location", errors)} defaultValue={job?.location ?? ""} className={inputClasses} />
          </Field>
          <Field name="employment_type" label="Hình thức" hint="Toàn thời gian, Bán thời gian…" errors={errors}>
            <input {...fieldProps("employment_type", errors)} defaultValue={job?.employment_type ?? ""} className={inputClasses} />
          </Field>
          <Field name="salary_note" label="Mức lương" hint="Thoả thuận, 8–12 triệu…" errors={errors}>
            <input {...fieldProps("salary_note", errors)} defaultValue={job?.salary_note ?? ""} className={inputClasses} />
          </Field>
        </div>
        <Field name="description" label="Mô tả công việc" required errors={errors}>
          <textarea {...fieldProps("description", errors)} rows={7} defaultValue={job?.description} className={textareaClasses} />
        </Field>
        <Field name="requirements" label="Yêu cầu ứng viên" hint="Mỗi dòng một yêu cầu." errors={errors}>
          <textarea {...fieldProps("requirements", errors)} rows={5} defaultValue={job?.requirements} className={textareaClasses} />
        </Field>
        <Field name="benefits" label="Quyền lợi" hint="Mỗi dòng một quyền lợi." errors={errors}>
          <textarea {...fieldProps("benefits", errors)} rows={5} defaultValue={job?.benefits} className={textareaClasses} />
        </Field>
      </div>

      <div className={`${cardClasses} flex flex-col gap-2 p-5`}>
        {allowPublish ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium text-ink">
            <input type="checkbox" name="publish" defaultChecked={job?.status === "open"} className="admin-checkbox" />
            Mở tuyển ngay (hiện công khai trên website)
          </label>
        ) : (
          <p className="text-sm text-ink-2">Tin tuyển dụng sẽ được lưu ở trạng thái nháp, chờ Biên tập viên hoặc Quản trị duyệt mở tuyển.</p>
        )}
        {previewHref ? (
          <a href={previewHref} target="_blank" rel="noopener noreferrer" className="w-fit text-sm font-medium text-accent hover:underline">
            Xem trước trên website ↗
          </a>
        ) : job ? (
          <p className="text-xs text-ink-2">Tin chưa mở tuyển nên chưa xem được trên website.</p>
        ) : null}
      </div>

      {state.error && state.fieldErrors && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Btn type="submit" variant="primary" disabled={pending}>
          {pending ? "Đang lưu…" : "Lưu tin tuyển dụng"}
        </Btn>
        <Link href="/admin/tuyen-dung" className={btnClasses("ghost")}>
          Huỷ
        </Link>
        <AutosaveNote />
      </div>
    </form>
  );
}
