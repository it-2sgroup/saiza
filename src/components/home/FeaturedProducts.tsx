import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { ProductCard } from "@/components/products/ProductCard";
import type { ShopLink } from "@/components/products/shops";
import type { PublicProduct } from "@/lib/content/products";
import type { Dictionary, Locale } from "@/lib/i18n/types";

// "Featured" = the first products in the admin's own sort order. There is no
// per-product sales data on the site, so the section is not called
// "best sellers".
export function FeaturedProducts({
  t,
  locale,
  products,
  shops,
}: {
  t: Dictionary;
  locale: Locale;
  products: PublicProduct[];
  shops: ShopLink[];
}) {
  if (products.length === 0) return null;
  const copy = t.home.featured;
  return (
    <section aria-labelledby="featured-title" className="py-section">
      <Container>
        <SectionHeading
          id="featured-title"
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
          className="reveal mb-10"
          action={
            <LinkButton href="/san-pham" variant="outline">
              {t.home.catalog.viewAll.replace(/\s*→\s*$/, "")}
              <Icon name="arrowRight" size={18} />
            </LinkButton>
          }
        />
        {/* Phones: a swipeable row (four tall cards stacked would be a long scroll). */}
        <ul className="-mx-gutter flex snap-x snap-mandatory scroll-px-gutter gap-4 overflow-x-auto px-gutter pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-4">
          {products.slice(0, 4).map((product) => (
            <li key={product.id} className="w-[78vw] max-w-[20rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
              <ProductCard product={product} t={t} locale={locale} shops={shops.slice(0, 2)} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
