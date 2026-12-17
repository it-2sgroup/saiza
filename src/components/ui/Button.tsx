import Link from "next/link";
import type { ButtonHTMLAttributes } from "react";
import { cx } from "./cx";

// One button system for the public site. The admin also imports ActionButton
// (variant "accent"); "accent" and "dark" are kept as names for it, and they
// read the --color-accent / --color-ink tokens, so the admin's own theme
// still colours them.
const VARIANTS = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  accent: "bg-accent text-white hover:bg-accent-strong",
  dark: "bg-ink text-white hover:bg-accent",
  outline: "border border-line-strong bg-card/60 text-ink hover:border-ink hover:bg-card",
  ghost: "text-ink hover:bg-sunken",
  light: "bg-white text-ink hover:bg-wash",
  outlineLight: "border border-white/50 text-white hover:border-white hover:bg-white/10 focus-on-dark",
} as const;

const SIZES = {
  sm: "min-h-11 px-4 text-small",
  md: "min-h-12 px-6 text-[0.9375rem]",
  lg: "min-h-14 px-7 text-base",
} as const;

export type ButtonVariant = keyof typeof VARIANTS;
export type ButtonSize = keyof typeof SIZES;

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cx(
    "inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap",
    "transition-[background-color,border-color,color,transform] duration-200 ease-out-quart active:scale-[0.97]",
    "disabled:pointer-events-none disabled:opacity-55",
    VARIANTS[variant],
    SIZES[size],
    className,
  );
}

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
};

type LinkButtonProps = CommonProps & {
  href: string;
  /** Opens in a new tab (marketplaces, social) with rel=noopener. */
  external?: boolean;
  onClick?: () => void;
  "aria-label"?: string;
};

export function LinkButton({ href, external, variant, size, className, children, onClick, ...rest }: LinkButtonProps) {
  const classes = buttonClasses({ variant, size, className });
  // tel:, mailto: and off-site links are plain anchors; next/link is for pages of this site.
  if (external || !href.startsWith("/")) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...rest}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} onClick={onClick} {...rest}>
      {children}
    </Link>
  );
}

type ActionButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>;

export function ActionButton({ variant, size, className, children, type = "button", ...props }: ActionButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...props}>
      {children}
    </button>
  );
}
