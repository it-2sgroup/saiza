import { ViewTransition } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { SmartImage } from "@/components/ui/SmartImage";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";
import { Breadcrumbs } from "@/components/shared/PageHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import { ProductCard, productTransitionName } from "@/components/products/ProductCard";
import { shopLinks } from "@/components/products/shops";
import { getI18n } from "@/lib/i18n/server";
import { getPublicProductBySlug, getPublicProducts } from "@/lib/content/products";
import { getSiteConfig } from "@/lib/content/site-config";
import { roomHref } from "@/lib/content/rooms";
import { absoluteUrl, pageMetadata, summarize } from "@/lib/content/seo";
import { phoneToTelHref } from "@/lib/phone";

type Props = { params: Promise<{ slug: string }> };

const SURFACE = {
  laundry: "bg-room-laundry-soft",
  bathroom: "bg-room-bathroom-soft",
  kitchen: "bg-room-kitchen-soft",
  home: "bg-room-home-soft",
} as const;

function linesOf(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-*•]\s*|^\d+[.)]\s*/, "").trim())
    .filter(Boolean);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const [{ t, locale }, product] = await Promise.all([getI18n(), getPublicProductBySlug(slug)]);
  if (!product) return { title: t.nav.products };
  const name = product.name[locale] || product.name.vi;
  return pageMetadata({
    title: name,
    description: summarize(product.descLong[locale] || product.descShort[locale] || t.productsPage.subtitle),
    path: `/san-pham/${product.slug}`,
    image: product.image,
    imageAlt: name,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const [{ t, locale }, product, products, config] = await Promise.all([
    getI18n(),
    getPublicProductBySlug(slug),
    getPublicProducts(),
    getSiteConfig(),
  ]);
  if (!product) notFound();

  const d = t.productDetail;
  const name = product.name[locale] || product.name.vi;
  const roomName = t.home.rooms[product.room].name;
  const shops = shopLinks(config, t);
  const features = linesOf(product.features[locale]);
  const usage = linesOf(product.usage[locale]);
  const notes = linesOf(product.notes[locale]);
  const specs = [
    { label: d.specBrand, value: product.brand },
    { label: d.volumeLabel, value: product.volume ?? "" },
    { label: d.specType, value: product.productType[locale] },
    { label: d.specForm, value: product.form[locale] },
    { label: d.specShelfLife, value: product.shelfLife[locale] },
    { label: d.specScent, value: product.scent[locale] },
    { label: d.specIngredients, value: product.ingredients[locale] },
  ].filter((row) => row.value);

  const sameRoom = products.filter((p) => p.id !== product.id && p.room === product.room);
  const others = products.filter((p) => p.id !== product.id && p.room !== product.room);
  const related = [...sameRoom, ...others].slice(0, 4);

  const url = absoluteUrl(`/san-pham/${product.slug}`);

  return (
    <>
      {/* Only facts stored for this product — no invented price, rating or review. */}
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name,
            description: product.descLong[locale] || product.descShort[locale] || undefined,
            image: [absoluteUrl(product.image)],
            brand: { "@type": "Brand", name: product.brand },
            category: roomName,
            url,
            ...(product.volume ? { size: product.volume } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: t.nav.home, item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: t.nav.products, item: absoluteUrl("/san-pham") },
              { "@type": "ListItem", position: 3, name, item: url },
            ],
          },
        ]}
      />

      <Container className="pt-6 pb-section sm:pt-10">
        <Breadcrumbs
          className="mb-8"
          items={[
            { label: t.nav.home, href: "/" },
            { label: t.nav.products, href: "/san-pham" },
            { label: roomName, href: roomHref(product.room) },
            { label: name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className={cx("relative aspect-square overflow-hidden rounded-panel", SURFACE[product.room])}>
              <ViewTransition name={productTransitionName(product.slug)} share="product-morph" default="none">
                <div className="absolute inset-0">
                  <SmartImage
                    src={product.image}
                    alt={name}
                    fill
                    preload
                    fetchPriority="high"
                    loading="eager"
                    sizes="(min-width: 1024px) 600px, 100vw"
                    className="object-cover"
                  />
                </div>
              </ViewTransition>
            </div>
          </div>

          <div className="flex flex-col gap-7">
            <div className="flex flex-col gap-4">
              <Badge tone={product.room} className="self-start">
                {roomName}
              </Badge>
              <h1 className="font-display text-h1 font-semibold text-balance text-ink">{name}</h1>
              {product.descLong[locale] && <p className="text-lead text-ink-2">{product.descLong[locale]}</p>}
            </div>

            {features.length > 0 && (
              <section aria-labelledby="features-title" className="flex flex-col gap-3">
                <h2 id="features-title" className="text-eyebrow font-semibold text-ink uppercase">
                  {d.featuresTitle}
                </h2>
                <ul className="grid gap-2.5 sm:grid-cols-2">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-body text-ink">
                      <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-room-home-soft text-success">
                        <Icon name="check" size={12} strokeWidth={3} />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="flex flex-col gap-5 rounded-card border border-line bg-card p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-small text-ink-2">{d.priceLabel}</span>
                <span className="font-display text-h3 font-semibold text-ink">
                  {product.priceLabel[locale] || d.priceContact}
                </span>
              </div>
              {shops.length > 0 && (
                <div className="flex flex-col gap-3">
                  <span className="text-small font-semibold text-ink">{d.buyTitle}</span>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {shops.map((shop, i) => (
                      <LinkButton
                        key={shop.id}
                        href={shop.href}
                        external
                        variant={i === 0 ? "primary" : "outline"}
                        aria-label={`${shop.label} — ${name}`}
                      >
                        {shop.label}
                        <Icon name="arrowUpRight" size={16} />
                      </LinkButton>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid gap-2.5 border-t border-line pt-5 sm:grid-cols-2">
                <LinkButton href="/lien-he" variant="dark">
                  {d.ctaQuote}
                </LinkButton>
                <LinkButton href={phoneToTelHref(config.phone)} variant="ghost" className="border border-line">
                  <Icon name="phone" size={17} />
                  {d.ctaCall}
                </LinkButton>
              </div>
            </div>

            {specs.length > 0 && (
              <section aria-labelledby="specs-title">
                <h2 id="specs-title" className="mb-3 font-display text-h3 font-semibold text-ink">
                  {d.tabInfo}
                </h2>
                <dl className="divide-y divide-line overflow-hidden rounded-card border border-line bg-card">
                  {specs.map((row) => (
                    <div key={row.label} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
                      <dt className="text-small font-semibold text-ink">{row.label}</dt>
                      <dd className="text-small text-ink-2">{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {usage.length > 0 && (
              <section aria-labelledby="usage-title">
                <h2 id="usage-title" className="mb-3 font-display text-h3 font-semibold text-ink">
                  {d.tabUsage}
                </h2>
                <ol className="flex flex-col gap-3">
                  {usage.map((line, i) => (
                    <li key={`${i}-${line}`} className="flex gap-4 text-body text-ink-2">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-wash text-small font-bold text-accent-strong">
                        {i + 1}
                      </span>
                      <span className="pt-1">{line}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {notes.length > 0 && (
              <section aria-labelledby="notes-title" className="rounded-card bg-sunken p-5 sm:p-6">
                <h2 id="notes-title" className="mb-2 text-eyebrow font-semibold text-ink uppercase">
                  {d.tabNotes}
                </h2>
                <ul className="flex list-disc flex-col gap-1.5 pl-5 text-small text-ink-2 marker:text-ink-2">
                  {notes.map((line, i) => (
                    <li key={`${i}-${line}`}>{line}</li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="border-t border-line bg-sunken py-section">
          <Container>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 id="related-title" className="font-display text-h2 font-semibold text-ink">
                {d.relatedTitle}
              </h2>
              <LinkButton href="/san-pham" variant="outline">
                {d.backToList}
                <Icon name="arrowRight" size={18} />
              </LinkButton>
            </div>
            <ul className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} t={t} locale={locale} shops={shops.slice(0, 2)} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
