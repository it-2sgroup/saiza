import type { ComponentPropsWithoutRef, ElementType } from "react";
import { cx } from "./cx";

type ContainerProps<T extends ElementType> = {
  as?: T;
  /** narrow = reading width for articles and forms. */
  width?: "site" | "narrow";
} & ComponentPropsWithoutRef<T>;

export function Container<T extends ElementType = "div">({ as, width = "site", className, ...props }: ContainerProps<T>) {
  const Component = as || "div";
  return (
    <Component
      className={cx("mx-auto w-full px-gutter", width === "narrow" ? "max-w-3xl" : "max-w-site", className)}
      {...props}
    />
  );
}
