import { cx } from "./cx";

type FormFieldProps = {
  id: string;
  label: string;
  type?: string;
  required?: boolean;
  /** Visible word shown next to required labels (e.g. "bắt buộc"). */
  requiredLabel?: string;
  multiline?: boolean;
  rows?: number;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  hintId?: string;
  invalid?: boolean;
  maxLength?: number;
};

const fieldClasses =
  "w-full rounded-tile border border-line-strong bg-card px-4 py-3 text-base text-ink placeholder:text-ink-2/70 transition-[border-color,box-shadow] duration-200 hover:border-ink/40 focus-visible:border-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/20 aria-[invalid=true]:border-danger";

export function FormField({
  id,
  label,
  type = "text",
  required,
  requiredLabel,
  multiline,
  rows = 4,
  autoComplete,
  inputMode,
  hintId,
  invalid,
  maxLength,
}: FormFieldProps) {
  const shared = {
    id,
    name: id,
    required,
    "aria-describedby": hintId,
    "aria-invalid": invalid || undefined,
    maxLength,
  };
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small font-semibold text-ink">
        {label.replace(/\s*\(\*\)\s*$/, "")}
        {required && requiredLabel && <span className="ml-1.5 font-normal text-ink-2">({requiredLabel})</span>}
      </label>
      {multiline ? (
        <textarea rows={rows} className={cx("min-h-28 resize-y", fieldClasses)} {...shared} />
      ) : (
        <input type={type} autoComplete={autoComplete} inputMode={inputMode} className={cx("min-h-12", fieldClasses)} {...shared} />
      )}
    </div>
  );
}
