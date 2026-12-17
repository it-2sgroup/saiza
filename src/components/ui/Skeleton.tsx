import { cx } from "./cx";

/** Placeholder block for loading.tsx screens. Pulses only when motion is allowed. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx("rounded-tile bg-sunken motion-safe:animate-pulse", className)} />;
}
