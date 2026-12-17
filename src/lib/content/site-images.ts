import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { HERO_SLIDES, type HeroSlide } from "@/lib/data/hero";
import { kolList, type Kol } from "@/lib/data/kol";
import { galleryImages } from "@/lib/data/gallery";
import { CONTENT_TAGS } from "./cacheTags";
import { cachedRead } from "./cached";

export const DEFAULT_LOGO_DARK = "/images/brand/saiza-logo-navy.png";
export const DEFAULT_LOGO_LIGHT = "/images/brand/saiza-logo-white.png";
const DEFAULT_WHY_US_IMAGE = "/images/why-choose-lab.webp";
const DEFAULT_ABOUT_HERO_IMAGE = "https://2sgroup.vn/wp-content/uploads/2025/04/102581-1024x682.jpg";
const DEFAULT_PARTNERS_CTA_IMAGE =
  "https://2sgroup.vn/wp-content/uploads/2025/04/11f57cbc-5a38-44e2-9040-47f02ba311b9-20240705-ADP-Bosch-17-1024x576.webp";

// Fixed named slots — an admin can only ever replace the picture here, never
// add/remove a slot. Open-ended lists (hero banners, KOL photos, about-page
// gallery) live in `site_image_items` instead — see getHeroSlides()/
// getKolList()/getGalleryImages() below.
export type SiteImageDef = {
  key: string;
  group: string;
  label: string;
  defaultUrl: string;
};

// Before/after photo pairs for the home page. Deliberately NO default
// picture: the section only renders once staff upload a real BEFORE and a
// real AFTER photo for the same pair — the site never shows a staged or
// borrowed comparison.
export const BEFORE_AFTER_SLOTS = 4;
export const BEFORE_AFTER_GROUP = "Trang chủ — Trước & Sau";

const BEFORE_AFTER_CATALOG: SiteImageDef[] = Array.from({ length: BEFORE_AFTER_SLOTS }, (_, i) => [
  {
    key: `before_after.${i + 1}.before`,
    group: BEFORE_AFTER_GROUP,
    label: `Cặp ${i + 1} — ảnh TRƯỚC khi làm sạch`,
    defaultUrl: "",
  },
  {
    key: `before_after.${i + 1}.after`,
    group: BEFORE_AFTER_GROUP,
    label: `Cặp ${i + 1} — ảnh SAU khi làm sạch (cùng góc chụp)`,
    defaultUrl: "",
  },
]).flat();

export const SITE_IMAGE_CATALOG: SiteImageDef[] = [
  { key: "logo.dark", group: "Thương hiệu", label: "Logo (nền sáng)", defaultUrl: DEFAULT_LOGO_DARK },
  { key: "logo.light", group: "Thương hiệu", label: "Logo (nền tối)", defaultUrl: DEFAULT_LOGO_LIGHT },
  { key: "why_us.image", group: "Trang chủ — Vì sao chọn SAIZA", label: "Ảnh minh hoạ", defaultUrl: DEFAULT_WHY_US_IMAGE },
  { key: "about.hero_image", group: "Giới thiệu", label: "Ảnh minh hoạ đầu trang", defaultUrl: DEFAULT_ABOUT_HERO_IMAGE },
  {
    key: "partners.cta_image",
    group: "Đối tác & Đại lý",
    label: "Ảnh băng kêu gọi liên hệ",
    defaultUrl: DEFAULT_PARTNERS_CTA_IMAGE,
  },
  ...BEFORE_AFTER_CATALOG,
];

// The large banners in /public/images were converted from PNG (1.6–2.2 MB
// each) to WebP (65–170 KB) under the same base name. Rows saved in the
// database before that still point at the .png paths, so map them here
// instead of serving a 404.
const CONVERTED_TO_WEBP = new Set([
  "banner-kitchen-bathroom",
  "banner-product-closeup",
  "banner-saiza-clean-promo",
  "banner-silky-clean-promo",
  "banner-warehouse",
  "why-choose-lab",
]);

export function normalizeImageUrl(url: string): string {
  const match = /^\/images\/([\w-]+)\.png$/.exec(url);
  if (match && CONVERTED_TO_WEBP.has(match[1])) return `/images/${match[1]}.webp`;
  return url;
}

const readSiteImageOverrides = cachedRead(
  "site_images",
  [CONTENT_TAGS.images],
  async (): Promise<Record<string, string>> => {
    const { data, error } = await createPublicClient().from("site_images").select("key, url");
    if (error) throw error;
    const map: Record<string, string> = {};
    for (const row of data ?? []) if (row.url) map[row.key] = normalizeImageUrl(row.url);
    return map;
  },
  () => ({}),
);

// Cached across requests (tag CONTENT_TAGS.images) and deduped per request.
export const getSiteImageOverrides = cache(readSiteImageOverrides);

function resolve(overrides: Record<string, string>, key: string, fallback: string) {
  return overrides[key] || fallback;
}

export async function getLogoUrls() {
  const overrides = await getSiteImageOverrides();
  return {
    dark: resolve(overrides, "logo.dark", DEFAULT_LOGO_DARK),
    light: resolve(overrides, "logo.light", DEFAULT_LOGO_LIGHT),
  };
}

export async function getWhyUsImage(): Promise<string> {
  const overrides = await getSiteImageOverrides();
  return resolve(overrides, "why_us.image", DEFAULT_WHY_US_IMAGE);
}

export async function getAboutHeroImage(): Promise<string> {
  const overrides = await getSiteImageOverrides();
  return resolve(overrides, "about.hero_image", DEFAULT_ABOUT_HERO_IMAGE);
}

export async function getPartnersCtaImage(): Promise<string> {
  const overrides = await getSiteImageOverrides();
  return resolve(overrides, "partners.cta_image", DEFAULT_PARTNERS_CTA_IMAGE);
}

export type BeforeAfterPair = { id: number; before: string; after: string };

/** Only complete pairs (both photos uploaded) — never half a comparison. */
export async function getBeforeAfterPairs(): Promise<BeforeAfterPair[]> {
  const overrides = await getSiteImageOverrides();
  const pairs: BeforeAfterPair[] = [];
  for (let i = 1; i <= BEFORE_AFTER_SLOTS; i++) {
    const before = overrides[`before_after.${i}.before`];
    const after = overrides[`before_after.${i}.after`];
    if (before && after) pairs.push({ id: i, before, after });
  }
  return pairs;
}

// --- Open-ended lists: admin can add/remove entries, not just replace one ---

type SiteImageItemRow = { id: string; url: string; label: string | null; bright: boolean };

const readSiteImageItems = cachedRead(
  "site_image_items",
  [CONTENT_TAGS.images],
  async (listKey: string): Promise<SiteImageItemRow[] | null> => {
    const { data, error } = await createPublicClient()
      .from("site_image_items")
      .select("id, url, label, bright")
      .eq("list_key", listKey)
      .order("sort_order", { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => ({ ...row, url: normalizeImageUrl(row.url) }));
  },
  // null = "could not read", so each list falls back to its built-in default.
  () => null,
);

const getSiteImageItems = cache(readSiteImageItems);

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const items = await getSiteImageItems("hero");
  if (!items || items.length === 0) return HERO_SLIDES;
  return items.map((item) => ({ src: item.url, alt: item.label ?? "", bright: item.bright }));
}

export async function getKolList(): Promise<Kol[]> {
  const items = await getSiteImageItems("kol");
  if (!items || items.length === 0) return kolList;
  return items.map((item) => ({ name: item.label ?? "", image: item.url }));
}

export async function getGalleryImages(): Promise<string[]> {
  const items = await getSiteImageItems("gallery");
  if (!items || items.length === 0) return galleryImages;
  return items.map((item) => item.url);
}
