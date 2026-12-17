import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { heroSlideAlt, type HeroSlide } from "@/lib/data/hero";
import type { Dictionary } from "@/lib/i18n/types";
import type { SiteConfig } from "@/lib/content/site-config";
import { HeroSlides } from "./HeroSlides";

// Editorial split hero: the promise is plain server-rendered text (visible at
// first paint — it is the LCP element on phones), the photos sit in their own
// frame beside it. Several campaign banners have text baked into the picture,
// so nothing is ever laid over the photo.
export function Hero({ t, slides, config }: { t: Dictionary; slides: HeroSlide[]; config: SiteConfig }) {
  const hero = t.home.hero;
  const shops = [
    { name: "Shopee", href: config.shopeeUrl },
    { name: "TikTok Shop", href: config.tiktokShopUrl },
    { name: "Lazada", href: config.lazadaUrl },
  ].filter((s) => s.href);

  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] h-[36rem] w-[36rem] rounded-full bg-wash blur-3xl"
      />
      <Container className="relative grid items-center gap-10 pt-6 pb-section sm:pt-10 lg:grid-cols-[minmax(0,11fr)_minmax(0,13fr)] lg:gap-14 lg:pt-14">
        <div className="flex flex-col gap-6">
          <span className="inline-flex items-center gap-3 text-eyebrow font-semibold text-accent uppercase">
            <span aria-hidden="true" className="h-px w-10 bg-accent" />
            {hero.eyebrow}
          </span>

          <h1 id="hero-title" className="font-display text-display font-semibold text-balance text-ink">
            {hero.titleBefore}{" "}
            <span className="relative inline-block whitespace-nowrap text-accent">
              {hero.titleAccent}
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-[0.18em] w-full overflow-visible text-accent-2"
              >
                <path
                  d="M2 8.5C40 3 80 2.5 120 5s58 3 76-1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  className="animate-draw"
                />
              </svg>
            </span>{" "}
            {hero.titleAfter}
          </h1>

          <p className="max-w-[46ch] text-lead text-pretty text-ink-2">{hero.subtitle}</p>

          <div className="flex flex-wrap gap-3">
            <LinkButton href={config.shopeeUrl} external size="lg">
              <Icon name="bag" size={20} />
              {hero.ctaShopee}
            </LinkButton>
            <LinkButton href="/doi-tac-dai-ly" variant="outline" size="lg">
              {hero.ctaSecondary}
              <Icon name="arrowRight" size={18} />
            </LinkButton>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-ink-2">
            <span>{hero.alsoOn}</span>
            <ul className="flex flex-wrap items-center gap-2">
              {shops.map((shop) => (
                <li key={shop.name}>
                  <a
                    href={shop.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-full border border-line px-3.5 font-semibold text-ink transition-colors hover:border-ink"
                  >
                    {shop.name}
                  </a>
                </li>
              ))}
            </ul>
            <Link
              href="/san-pham"
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline-offset-4 hover:underline"
            >
              {hero.ctaPrimary}
              <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>

        <HeroSlides
          slides={slides.map((slide, i) => ({ src: slide.src, alt: heroSlideAlt(slide, i) }))}
          labels={{
            region: hero.slidesLabel,
            slide: hero.slideLabel,
            pause: t.common.pauseCarousel,
            play: t.common.playCarousel,
          }}
        />
      </Container>
    </section>
  );
}
