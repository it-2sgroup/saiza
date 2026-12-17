import type { Metadata } from "next";

/** Canonical origin of the public site. Set NEXT_PUBLIC_SITE_URL in production. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://websaiza.vercel.app").replace(/\/+$/, "");
export const SITE_NAME = "SAIZA";

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

type PageMetaInput = {
  title: string;
  description: string;
  /** Path of the page, e.g. "/san-pham/drum-cleaner". */
  path: string;
  /** Absolute or root-relative image. Omit to use the site's generated OG image. */
  image?: string | null;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  /** Use the title as-is instead of the "… | SAIZA" template. */
  absoluteTitle?: boolean;
};

/** Title, description, canonical, Open Graph and Twitter card for one page. */
export function pageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
  absoluteTitle,
}: PageMetaInput): Metadata {
  const images = image ? [{ url: absoluteUrl(image), alt: imageAlt ?? title }] : undefined;
  const ogTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: ogTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "vi_VN",
      type,
      ...(images ? { images } : {}),
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}

/** Plain-text description of at most ~160 characters, cut on a word boundary. */
export function summarize(text: string, max = 160): string {
  const clean = text
    .replace(/[#*_>`[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max - 30))}…`;
}

/** Serialises JSON-LD for a <script type="application/ld+json">, safe against "</script>". */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
