import Image from "next/image";
import { cx } from "./cx";

type SaizaLogoProps = {
  className?: string;
  tone?: "dark" | "light";
  src?: string;
  /** The header logo is above the fold on every page: load it eagerly. */
  eager?: boolean;
};

const LOGO_ASPECT = 936 / 340;

export function SaizaLogo({ className = "h-7", tone = "dark", src: srcOverride, eager }: SaizaLogoProps) {
  const src = srcOverride ?? (tone === "light" ? "/images/brand/saiza-logo-white.png" : "/images/brand/saiza-logo-navy.png");
  return (
    <Image
      src={src}
      alt="SAIZA"
      width={936}
      height={340}
      sizes="128px"
      loading={eager ? "eager" : "lazy"}
      // Tiny PNG: never let it compete with the hero photo for bandwidth.
      fetchPriority="low"
      style={{ aspectRatio: LOGO_ASPECT }}
      className={cx("w-auto object-contain", className)}
    />
  );
}
