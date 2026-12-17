import { cx } from "./cx";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "left" | "center";
  tone?: "ink" | "light";
  as?: "h1" | "h2";
  /** Optional link or control shown at the end of the heading row. */
  action?: React.ReactNode;
  id?: string;
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "left",
  tone = "ink",
  as = "h2",
  action,
  id,
  className,
}: SectionHeadingProps) {
  const Heading = as;
  const center = align === "center";
  return (
    <div
      className={cx(
        "flex flex-wrap items-end justify-between gap-x-8 gap-y-5",
        center && "justify-center text-center",
        className,
      )}
    >
      <div className={cx("flex max-w-2xl flex-col gap-3", center && "items-center")}>
        {eyebrow && (
          <span
            className={cx(
              "text-eyebrow font-semibold uppercase",
              tone === "light" ? "text-white/75" : "text-accent",
            )}
          >
            {eyebrow}
          </span>
        )}
        <Heading
          id={id}
          className={cx(
            "font-display font-semibold text-balance",
            as === "h1" ? "text-h1" : "text-h2",
            tone === "light" ? "text-white" : "text-ink",
          )}
        >
          {title}
        </Heading>
        {subtitle && (
          <p className={cx("text-lead text-pretty", tone === "light" ? "text-white/78" : "text-ink-2")}>{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
