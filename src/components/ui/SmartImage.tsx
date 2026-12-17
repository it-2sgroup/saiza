import Image, { type ImageProps } from "next/image";

// Hosts next/image may optimise (must match images.remotePatterns in
// next.config.ts). Staff can paste a cover image URL from any host in the
// admin; those are still rendered through next/image — lazy, sized, async
// decoded — but served as-is instead of failing the optimiser's host check.
const OPTIMIZABLE_HOSTS = [/^2sgroup\.vn$/, /\.supabase\.co$/, /^i\.ytimg\.com$/];

export function canOptimize(src: string): boolean {
  if (src.startsWith("/") && !src.startsWith("//")) return true;
  try {
    const { protocol, hostname } = new URL(src);
    return protocol === "https:" && OPTIMIZABLE_HOSTS.some((re) => re.test(hostname));
  } catch {
    return false;
  }
}

export function SmartImage({ src, unoptimized, ...props }: ImageProps & { src: string }) {
  return <Image src={src} unoptimized={unoptimized || !canOptimize(src)} {...props} />;
}
