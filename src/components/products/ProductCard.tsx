import { ViewTransition } from "react";
import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { buttonClasses } from "@/components/ui/Button";
import { cx } from "@/components/ui/cx";
import type { PublicProduct } from "@/lib/content/products";
import type { Dictionary, Locale } from "@/lib/i18n/types";
import type { ShopLink } from "./shops";

const SURFACE = {
  laundry: "bg-room-laundry-soft",
  bathroom: "bg-room-bathroom-soft",
  kitchen: "bg-room-kitchen-soft",
  home: "bg-room-home-soft",
} as const;

/** Name of the shared-element view transition between this card and the product page. */
export function productTransitionName(slug: string) {
  return `product-${slug.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
}

export function ProductCard({
  product,
  t,
  locale,
  shops,
  headingLevel = "h3",
  sizes = "(min-width: 1280px) 300px, (min-width: 640px) 45vw, 92vw",
}: {
  product: PublicProduct;
  t: Dictionary;
  locale: Locale;
  shops: ShopLink[];
  headingLevel?: "h2" | "h3";
  sizes?: string;
}) {
  const Heading = headingLevel;
  const name = product.name[locale] || product.name.vi;
  const href = `/san-pham/${product.slug}`;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-card transition-[box-shadow,transform] duration-300 ease-out-quart hover:-translate-y-1 hover:shadow-lift motion-reduce:hover:translate-y-0">
      <div className={cx("relative aspect-square overflow-hidden", SURFACE[product.room])}>
        <ViewTransition name={productTransitionName(product.slug)} share="product-morph" default="none">
          <div className="absolute inset-0 transition-transform duration-500 ease-out-quart group-hover:scale-[1.04] motion-reduce:transform-none">
            <SmartImage src={product.image} alt={name} fill sizes={sizes} className="object-cover" />
          </div>
        </ViewTransition>
        <Badge tone={product.room} className="absolute top-4 left-4">
          {t.home.rooms[product.room].name}
        </Badge>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <Heading className="text-lg leading-snug font-semibold text-ink">
          <Link href={href} className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent focus-visible:after:outline-solid">
            {name}
          </Link>
        </Heading>
        {product.descShort[locale] && (
          <p className="line-clamp-3 text-small text-ink-2">{product.descShort[locale]}</p>
        )}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-small font-semibold text-accent">
          {t.home.catalog.viewDetails.replace(/\s*→\s*$/, "")}
          <Icon name="arrowRight" size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
        {shops.length > 0 && (
          <div className="relative z-10 flex flex-wrap gap-2 border-t border-line pt-4">
            {shops.map((shop, i) => (
              <a
                key={shop.id}
                href={shop.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${shop.label} — ${name}`}
                className={buttonClasses({ variant: i === 0 ? "primary" : "outline", size: "sm", className: "flex-1 px-3" })}
              >
                {shop.short}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
