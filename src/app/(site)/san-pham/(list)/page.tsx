import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { ProductCard } from "@/components/products/ProductCard";
import { shopLinks } from "@/components/products/shops";
import { cx } from "@/components/ui/cx";
import { VisuallyHidden } from "@/components/ui/VisuallyHidden";
import { getI18n } from "@/lib/i18n/server";
import { getPublicProducts } from "@/lib/content/products";
import { getSiteConfig } from "@/lib/content/site-config";
import { ROOM_IDS, roomFromSlug, roomHref } from "@/lib/content/rooms";
import { pageMetadata } from "@/lib/content/seo";

type Props = { searchParams: Promise<{ phong?: string | string[] }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const [{ t }, { phong }] = await Promise.all([getI18n(), searchParams]);
  const room = roomFromSlug(typeof phong === "string" ? phong : undefined);
  const title = room ? `${t.nav.products} ${t.home.rooms[room].name.toLowerCase()}` : t.nav.products;
  return pageMetadata({
    title,
    description: room ? t.home.rooms[room].desc : t.productsPage.subtitle,
    // Filtered views are the same catalogue: one canonical URL for all of them.
    path: "/san-pham",
  });
}

export default async function ProductsPage({ searchParams }: Props) {
  const [{ t, locale }, products, config, { phong }] = await Promise.all([
    getI18n(),
    getPublicProducts(),
    getSiteConfig(),
    searchParams,
  ]);
  const room = roomFromSlug(typeof phong === "string" ? phong : undefined);
  const visible = room ? products.filter((p) => p.room === room) : products;
  const shops = shopLinks(config, t);

  const filters = [
    { id: "all", label: t.productsPage.filterAll, href: "/san-pham", active: !room, count: products.length },
    ...ROOM_IDS.map((id) => ({
      id,
      label: t.home.rooms[id].name,
      href: roomHref(id),
      active: room === id,
      count: products.filter((p) => p.room === id).length,
    })),
  ];

  return (
    <>
      <PageHeader
        eyebrow={t.productsPage.eyebrow}
        title={t.productsPage.title}
        subtitle={t.productsPage.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.products }]}
      />
      <Container className="pb-section">
        <nav aria-label={t.productsPage.filterLabel} className="-mx-gutter mb-8 overflow-x-auto px-gutter">
          <ul className="flex w-max gap-2">
            {filters.map((f) => (
              <li key={f.id}>
                <Link
                  href={f.href}
                  scroll={false}
                  aria-current={f.active ? "page" : undefined}
                  className={cx(
                    "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-small font-semibold transition-colors",
                    f.active ? "border-ink bg-ink text-white" : "border-line-strong bg-card text-ink hover:border-ink",
                  )}
                >
                  {f.label}
                  <span className={cx("text-xs", f.active ? "text-white/70" : "text-ink-2")}>{f.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <p aria-live="polite">
          <VisuallyHidden>
            {visible.length} {t.productsPage.productsUnit}
            {room ? ` — ${t.home.rooms[room].name}` : ""}
          </VisuallyHidden>
        </p>

        {visible.length === 0 ? (
          <p className="rounded-card bg-sunken p-8 text-ink-2">{t.productsPage.empty}</p>
        ) : (
          <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} t={t} locale={locale} shops={shops.slice(0, 2)} headingLevel="h2" />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
