import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SaizaLogo } from "@/components/ui/SaizaLogo";
import { LinkButton } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { phoneToTelHref } from "@/lib/phone";
import type { Dictionary, Locale } from "@/lib/i18n/types";
import type { SiteConfig } from "@/lib/content/site-config";
import type { PublicProduct } from "@/lib/content/products";

type FooterProps = {
  t: Dictionary;
  locale: Locale;
  logoSrc?: string;
  config: SiteConfig;
  products: PublicProduct[];
};

const linkClass =
  "inline-flex min-h-11 items-center text-small text-white/75 transition-colors hover:text-white focus-on-dark sm:min-h-9";

export function Footer({ t, locale, logoSrc, config, products }: FooterProps) {
  const socials: { name: string; href: string; icon: IconName }[] = [
    { name: "Facebook", href: config.facebookUrl, icon: "facebook" as const },
    { name: "Zalo", href: config.zaloUrl, icon: "zalo" as const },
    { name: "TikTok", href: config.tiktokUrl, icon: "tiktok" as const },
  ].filter((s) => s.href && s.href !== "#");

  const shops = [
    { name: "Shopee", href: config.shopeeUrl },
    { name: "TikTok Shop", href: config.tiktokShopUrl },
    { name: "Lazada", href: config.lazadaUrl },
  ].filter((s) => s.href);

  return (
    <footer id="site-footer" className="focus-on-dark relative mt-auto overflow-hidden bg-navy-deep text-white/75">
      <Container className="pt-section">
        <div className="flex flex-col gap-6 border-b border-white/12 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-xl flex-col gap-3">
            <h2 className="font-display text-h2 font-semibold text-balance text-white">{t.footer.ctaTitle}</h2>
            <p className="text-lead text-white/75">{t.footer.ctaSubtitle}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <LinkButton href="/lien-he" variant="light" size="lg">
              {t.footer.ctaButton}
              <Icon name="arrowRight" size={18} />
            </LinkButton>
            <LinkButton href={phoneToTelHref(config.phone)} variant="outlineLight" size="lg">
              <Icon name="phone" size={18} />
              {config.phone}
            </LinkButton>
          </div>
        </div>
      </Container>

      <Container className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <div className="flex flex-col gap-5">
          <SaizaLogo tone="light" src={logoSrc} className="h-10 self-start" />
          <p className="max-w-[28ch] text-body text-white/70">{t.footer.tagline}</p>
          {socials.length > 0 && (
            <ul className="flex gap-2.5">
              {socials.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white hover:bg-white/10"
                  >
                    <Icon name={social.icon} size={social.icon === "zalo" ? 22 : 17} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <nav aria-labelledby="footer-about">
          <h3 id="footer-about" className="mb-3 text-eyebrow font-semibold text-white uppercase">
            {t.footer.aboutHeading}
          </h3>
          <ul className="flex flex-col">
            {(
              [
                ["/gioi-thieu", t.nav.about],
                ["/doi-tac-dai-ly", t.nav.partners],
                ["/tin-tuc", t.nav.news],
                ["/hoat-dong", t.nav.activities],
                ["/tuyen-dung", t.nav.careers],
                ["/lien-he", t.nav.contact],
              ] as const
            ).map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-products">
          <h3 id="footer-products" className="mb-3 text-eyebrow font-semibold text-white uppercase">
            {t.footer.productsHeading}
          </h3>
          <ul className="flex flex-col">
            {products.slice(0, 6).map((product) => (
              <li key={product.id}>
                <Link href={`/san-pham/${product.slug}`} className={linkClass}>
                  {product.name[locale] || product.name.vi}
                </Link>
              </li>
            ))}
          </ul>
          {shops.length > 0 && (
            <>
              <h3 className="mt-6 mb-3 text-eyebrow font-semibold text-white uppercase">{t.footer.shopHeading}</h3>
              <ul className="flex flex-wrap gap-2">
                {shops.map((shop) => (
                  <li key={shop.name}>
                    <a
                      href={shop.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-4 text-small font-medium text-white transition-colors hover:border-white hover:bg-white/10"
                    >
                      {shop.name}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>

        <div>
          <h3 className="mb-3 text-eyebrow font-semibold text-white uppercase">{t.footer.contactHeading}</h3>
          <address className="flex flex-col gap-3 not-italic">
            <a href={phoneToTelHref(config.phone)} className="flex min-h-11 items-center gap-3 text-body font-semibold text-white hover:text-wash">
              <Icon name="phone" size={18} className="shrink-0 text-accent-2" />
              {config.phone}
            </a>
            <a href={`mailto:${config.email}`} className="flex min-h-11 items-center gap-3 text-small break-all hover:text-white">
              <Icon name="mail" size={18} className="shrink-0 text-accent-2" />
              {config.email}
            </a>
            {[
              [t.offices.hcm, config.office1Address],
              [t.offices.danang, config.office2Address],
            ].map(([label, address]) => (
              <p key={label} className="flex gap-3 text-small">
                <Icon name="pin" size={18} className="mt-0.5 shrink-0 text-accent-2" />
                <span>
                  <span className="block font-semibold text-white">{label}</span>
                  {address}
                </span>
              </p>
            ))}
          </address>
        </div>
      </Container>

      <Container className="flex flex-col gap-2 border-t border-white/12 py-6 text-small text-white/60 sm:flex-row sm:justify-between">
        <span>{t.footer.copyright}</span>
        <span>{t.footer.credit}</span>
      </Container>
    </footer>
  );
}
