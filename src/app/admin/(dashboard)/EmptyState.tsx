import Link from "next/link";
import type { ReactNode } from "react";
import { btnClasses } from "./controls";

/**
 * Shown instead of an empty list: says what is missing in plain words and
 * offers exactly one next step, so nobody is left staring at a blank page.
 */
export function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  icon,
}: {
  title: string;
  description?: ReactNode;
  actionHref?: string;
  actionLabel?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-line bg-card px-6 py-14 text-center">
      <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-wash text-accent">
        {icon ?? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7h18M3 12h18M3 17h10" />
          </svg>
        )}
      </span>
      <div className="flex max-w-[420px] flex-col gap-1">
        <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
        {description && <p className="text-sm text-ink-2">{description}</p>}
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref} className={btnClasses("primary", "md", "mt-1")}>
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
