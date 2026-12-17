import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content/seo";
import { getPublicProducts } from "@/lib/content/products";
import { getOpenJobs, getPublishedNews } from "@/lib/content/posts";
import { CAMPAIGNS } from "@/lib/content/campaigns";

// Rebuilt at most hourly; the content reads behind it are tag-cached.
export const revalidate = 3600;

const STATIC_PAGES: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/san-pham", priority: 0.9, changeFrequency: "weekly" },
  { path: "/gioi-thieu", priority: 0.6, changeFrequency: "monthly" },
  { path: "/doi-tac-dai-ly", priority: 0.7, changeFrequency: "monthly" },
  { path: "/tin-tuc", priority: 0.7, changeFrequency: "daily" },
  { path: "/hoat-dong", priority: 0.6, changeFrequency: "weekly" },
  { path: "/tuyen-dung", priority: 0.5, changeFrequency: "weekly" },
  { path: "/lien-he", priority: 0.6, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, news, jobs] = await Promise.all([getPublicProducts(), getPublishedNews(), getOpenJobs()]);
  const url = (path: string) => `${SITE_URL}${path}`;
  const date = (iso: string | null | undefined) => (iso ? new Date(iso) : undefined);

  return [
    ...STATIC_PAGES.map((p) => ({ url: url(p.path), changeFrequency: p.changeFrequency, priority: p.priority })),
    ...products.map((p) => ({
      url: url(`/san-pham/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: p.image.startsWith("http") ? [p.image] : [url(p.image)],
    })),
    ...news.map((n) => ({
      url: url(`/tin-tuc/${n.slug}`),
      lastModified: date(n.updated_at ?? n.published_at),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...jobs.map((j) => ({
      url: url(`/tuyen-dung/${j.slug}`),
      lastModified: date(j.updated_at ?? j.published_at),
      changeFrequency: "weekly" as const,
      priority: 0.4,
    })),
    ...CAMPAIGNS.map((c) => ({ url: url(`/hoat-dong/${c.slug}`), changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
