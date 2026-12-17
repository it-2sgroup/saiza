import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "./cx";

const VARIANTS = {
  default: "border border-line bg-card",
  sunken: "bg-sunken",
  raised: "bg-card shadow-soft",
} as const;

type CardProps<T extends ElementType> = {
  as?: T;
  variant?: keyof typeof VARIANTS;
  /** Lifts on hover — only for cards that are a link as a whole. */
  interactive?: boolean;
} & ComponentPropsWithoutRef<T>;

export function Card<T extends ElementType = "div">({
  as,
  variant = "default",
  interactive,
  className,
  ...props
}: CardProps<T>) {
  const Component = as || "div";
  return (
    <Component
      className={cx(
        "rounded-card",
        VARIANTS[variant],
        interactive &&
          "transition-[transform,box-shadow] duration-300 ease-out-quart hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0",
        className,
      )}
      {...props}
    />
  );
}
