import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";
import "../globals.css";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import { getI18n } from "@/lib/i18n/server";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { getLogoUrls } from "@/lib/content/site-images";
import { getSiteConfig } from "@/lib/content/site-config";
import { getPublicProducts } from "@/lib/content/products";
import { SITE_NAME, SITE_URL } from "@/lib/content/seo";

// Body: Be Vietnam Pro — drawn for Vietnamese, so stacked diacritics
// (ặ, ễ, ộ…) sit cleanly at every size. Display: Bricolage Grotesque — a
// contemporary grotesque with character for headlines; it ships a
// Vietnamese subset. Both load only latin + vietnamese, self-hosted by
// next/font (no request to Google at runtime).
const bodyFont = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const displayFont = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "vietnamese"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#faf9f6",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s | ${SITE_NAME}` },
    description: t.meta.description,
    applicationName: SITE_NAME,
    openGraph: {
      siteName: SITE_NAME,
      locale: locale === "vi" ? "vi_VN" : "en_US",
      type: "website",
      title: t.meta.title,
      description: t.meta.description,
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
    formatDetection: { telephone: false },
  };
}

export default async function SiteRootLayout({ children }: { children: React.ReactNode }) {
  const [{ locale, t }, logos, config, products] = await Promise.all([
    getI18n(),
    getLogoUrls(),
    getSiteConfig(),
    getPublicProducts(),
  ]);

  return (
    <html lang={locale} className={`${bodyFont.variable} ${displayFont.variable} h-full scroll-pt-24 antialiased`}>
      <body className="site-theme flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-ink px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.common.skipToContent}
        </a>
        <LanguageProvider locale={locale} dictionary={t}>
          <Header logoSrc={logos.dark} phone={config.phone} shopUrl={config.shopeeUrl} />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer t={t} locale={locale} logoSrc={logos.light} config={config} products={products} />
          <FloatingContact />
        </LanguageProvider>
      </body>
    </html>
  );
}
