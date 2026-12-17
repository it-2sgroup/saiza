import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-small text-ink-2">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex min-w-0 items-center gap-1">
            {i > 0 && <Icon name="arrowRight" size={13} className="shrink-0 opacity-50" />}
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-9 items-center rounded hover:text-accent">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="truncate text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Title block at the top of every inner page — the page's single <h1>. */
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  crumbs,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: Crumb[];
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cx("relative overflow-hidden", className)}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-48 -right-40 h-[30rem] w-[30rem] rounded-full bg-wash blur-3xl" />
      <Container className="relative flex flex-col gap-5 pt-8 pb-12 sm:pt-12 sm:pb-16">
        {crumbs && <Breadcrumbs items={crumbs} />}
        <div className="flex max-w-3xl flex-col gap-4">
          {eyebrow && <span className="text-eyebrow font-semibold text-accent uppercase">{eyebrow}</span>}
          <h1 className="font-display text-h1 font-semibold text-balance text-ink">{title}</h1>
          {subtitle && <p className="text-lead text-pretty text-ink-2">{subtitle}</p>}
        </div>
        {children}
      </Container>
    </header>
  );
}
