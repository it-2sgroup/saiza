import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };

/**
 * Every admin page starts with the same block: where am I (breadcrumb),
 * what is this page (title + one line of help), and the one main action.
 * A consistent header is what lets non-technical staff move between sections
 * without re-learning each page's layout.
 */
export function PageHeader({
  title,
  description,
  crumbs,
  actions,
}: {
  title: string;
  description?: ReactNode;
  crumbs?: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-col gap-3">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Đường dẫn" className="text-[13px] text-ink-2">
          <ol className="flex flex-wrap items-center gap-1.5">
            {crumbs.map((c, i) => (
              <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden className="text-ink-2/50">/</span>}
                {c.href ? (
                  <Link href={c.href} className="rounded hover:text-accent hover:underline">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-ink">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.01em] text-ink">{title}</h1>
          {description && <p className="max-w-[720px] text-[14.5px] text-ink-2">{description}</p>}
        </div>
        {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}
