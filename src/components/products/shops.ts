import type { SiteConfig } from "@/lib/content/site-config";
import type { Dictionary } from "@/lib/i18n/types";

export type ShopLink = { id: "shopee" | "tiktok" | "lazada"; href: string; label: string; short: string };

// The products table has no per-product marketplace links yet, so every
// "buy" button goes to SAIZA's official store on that marketplace (links
// editable in admin → Liên kết → Gian hàng). Lazada shows only once set.
export function shopLinks(config: SiteConfig, t: Dictionary): ShopLink[] {
  const links: ShopLink[] = [
    { id: "shopee", href: config.shopeeUrl, label: t.productsPage.buyShopee, short: "Shopee" },
    { id: "tiktok", href: config.tiktokShopUrl, label: t.productsPage.buyTiktok, short: "TikTok Shop" },
    { id: "lazada", href: config.lazadaUrl, label: t.productsPage.buyLazada, short: "Lazada" },
  ];
  return links.filter((link) => link.href && link.href !== "#");
}
