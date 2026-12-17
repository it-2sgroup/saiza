import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ProofStrip } from "@/components/home/ProofStrip";
import { RoomsBento } from "@/components/home/RoomsBento";
import { BeforeAfterSection } from "@/components/home/BeforeAfterSection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { VideosAndKol } from "@/components/home/VideosAndKol";
import { DealerCta } from "@/components/home/DealerCta";
import { NewsPreview } from "@/components/home/NewsPreview";
import { JsonLd } from "@/components/shared/JsonLd";
import { shopLinks } from "@/components/products/shops";
import { getI18n } from "@/lib/i18n/server";
import { getBeforeAfterPairs, getHeroSlides, getKolList, getLogoUrls, getPartnersCtaImage } from "@/lib/content/site-images";
import { getPublicProducts } from "@/lib/content/products";
import { getSiteConfig } from "@/lib/content/site-config";
import { getPublishedNews } from "@/lib/content/posts";
import { SITE_NAME, SITE_URL, absoluteUrl, pageMetadata } from "@/lib/content/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.meta.title, description: t.meta.description, path: "/", absoluteTitle: true });
}

export default async function HomePage() {
  const [{ t, locale }, slides, pairs, kols, dealerImage, products, config, news, logos] = await Promise.all([
    getI18n(),
    getHeroSlides(),
    getBeforeAfterPairs(),
    getKolList(),
    getPartnersCtaImage(),
    getPublicProducts(),
    getSiteConfig(),
    getPublishedNews(),
    getLogoUrls(),
  ]);

  const sameAs = [config.facebookUrl, config.tiktokUrl, config.zaloUrl, config.shopeeUrl, config.tiktokShopUrl, config.lazadaUrl]
    .filter((url) => url.startsWith("https://"))
    .filter((url, i, all) => all.indexOf(url) === i);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: SITE_NAME,
          url: SITE_URL,
          logo: absoluteUrl(logos.dark),
          description: t.meta.description,
          email: config.email,
          telephone: config.phone,
          address: [config.office1Address, config.office2Address].filter(Boolean).map((streetAddress) => ({
            "@type": "PostalAddress",
            streetAddress,
            addressCountry: "VN",
          })),
          contactPoint: {
            "@type": "ContactPoint",
            telephone: config.phone,
            contactType: "customer service",
            areaServed: "VN",
            availableLanguage: ["Vietnamese"],
          },
          sameAs,
        }}
      />
      <Hero t={t} slides={slides} config={config} />
      <ProofStrip t={t} locale={locale} />
      <RoomsBento t={t} products={products} />
      <BeforeAfterSection t={t} pairs={pairs} />
      <FeaturedProducts t={t} locale={locale} products={products} shops={shopLinks(config, t)} />
      <VideosAndKol t={t} videoIds={config.videoIds} kols={kols} />
      <DealerCta t={t} image={dealerImage} phone={config.phone} />
      <NewsPreview t={t} locale={locale} posts={news} />
    </>
  );
}
