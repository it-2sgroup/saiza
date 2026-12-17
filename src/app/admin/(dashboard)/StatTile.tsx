import Link from "next/link";
import { cardClasses } from "./controls";

/**
 * One number with its label. With `href` the whole tile is a link to the
 * section behind the number (e.g. "3 liên hệ mới" opens the inbox filtered
 * to new requests) — the quickest path from "what needs attention" to it.
 */
export function StatTile({
  label,
  value,
  sub,
  href,
  tone = "default",
}: {
  label: string;
  value: string | number;
  sub?: string;
  href?: string;
  tone?: "default" | "attention";
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className={`text-[28px] leading-none font-semibold tabular-nums ${tone === "attention" ? "text-accent" : "text-ink"}`}>
          {typeof value === "number" ? value.toLocaleString("vi-VN") : value}
        </div>
        {href && (
          <span aria-hidden className="text-ink-2/50 transition-colors group-hover:text-accent">
            →
          </span>
        )}
      </div>
      <div className="mt-2 text-[13.5px] font-medium text-ink-2">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-ink-2/80">{sub}</div>}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`${cardClasses} group block p-4 transition-colors hover:border-accent/40 hover:bg-wash/40`}>
        {body}
      </Link>
    );
  }
  return <div className={`${cardClasses} p-4`}>{body}</div>;
}
