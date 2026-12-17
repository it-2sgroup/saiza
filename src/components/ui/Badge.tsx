import { cx } from "./cx";

const TONES = {
  neutral: "bg-sunken text-ink-2",
  accent: "bg-wash text-accent-strong",
  onDark: "bg-white/12 text-white",
  success: "bg-room-home-soft text-success",
  laundry: "bg-room-laundry-soft text-room-laundry",
  bathroom: "bg-room-bathroom-soft text-room-bathroom",
  kitchen: "bg-room-kitchen-soft text-room-kitchen",
  home: "bg-room-home-soft text-room-home",
} as const;

export type BadgeTone = keyof typeof TONES;

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-eyebrow font-semibold uppercase",
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
