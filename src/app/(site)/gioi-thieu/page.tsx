import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Card } from "@/components/ui/Card";
import { SmartImage } from "@/components/ui/SmartImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Breadcrumbs } from "@/components/shared/PageHeader";
import { getI18n } from "@/lib/i18n/server";
import { getAboutHeroImage, getGalleryImages, getWhyUsImage } from "@/lib/content/site-images";
import { pageMetadata, summarize } from "@/lib/content/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({
    title: t.aboutPage.title,
    description: summarize(t.aboutPage.paragraphs[0] ?? t.meta.description),
    path: "/gioi-thieu",
  });
}

const FACT_ICONS: IconName[] = ["eye", "sparkle", "check", "globe"];

export default async function AboutPage() {
  const [{ t }, heroImage, gallery, whyUsImage] = await Promise.all([
    getI18n(),
    getAboutHeroImage(),
    getGalleryImages(),
    getWhyUsImage(),
  ]);
  const a = t.aboutPage;
  const facts = [a.vision, a.mission, a.values, a.capabilities];

  return (
    <>
      <Container className="pt-6 pb-section sm:pt-10">
        <Breadcrumbs className="mb-8" items={[{ label: t.nav.home, href: "/" }, { label: t.nav.about }]} />
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-5">
            <span className="text-eyebrow font-semibold text-accent uppercase">{a.eyebrow}</span>
            <h1 className="font-display text-h1 font-semibold text-balance text-ink">{a.title}</h1>
            {a.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-lead text-ink-2">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-panel bg-sunken shadow-lift">
            <SmartImage
              src={heroImage}
              alt={a.title}
              fill
              preload
              fetchPriority="high"
              loading="eager"
              sizes="(min-width: 1024px) 600px, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </Container>

      <section aria-label={a.eyebrow} className="border-y border-line bg-card py-section">
        <Container>
          <ul className="reveal-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {facts.map((fact, i) => (
              <Card as="li" variant="sunken" key={fact.title} className="flex flex-col gap-3 p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-accent shadow-soft">
                  <Icon name={FACT_ICONS[i]} size={20} />
                </span>
                <h2 className="font-display text-h3 font-semibold text-ink">{fact.title}</h2>
                <p className="text-small text-ink-2">{fact.body}</p>
              </Card>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="why-title" className="py-section">
        <Container className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div className="relative aspect-[4/5] overflow-hidden rounded-panel bg-sunken">
            <SmartImage
              src={whyUsImage}
              alt={t.home.whyUs.title}
              fill
              sizes="(min-width: 1024px) 520px, 100vw"
              className="parallax-soft object-cover"
            />
          </div>
          <div className="flex flex-col gap-8">
            <SectionHeading id="why-title" eyebrow={t.home.whyUs.eyebrow} title={t.home.whyUs.title} />
            <ol className="flex flex-col">
              {t.home.whyUs.items.map((item) => (
                <li key={item.number} className="reveal grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-6 last:border-b">
                  <span className="font-display text-h3 font-semibold text-accent">{item.number}</span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                    <p className="text-body text-ink-2">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="bg-sunken py-section">
          <Container>
            <h2 id="gallery-title" className="mb-8 font-display text-h2 font-semibold text-ink">
              {a.galleryTitle}
            </h2>
            <ul className="reveal-stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {gallery.map((src, i) => (
                <li key={src} className="relative aspect-[4/3] overflow-hidden rounded-tile bg-card">
                  <SmartImage
                    src={src}
                    alt={`${a.galleryTitle} ${i + 1}`}
                    fill
                    sizes="(min-width: 1024px) 300px, 50vw"
                    className="object-cover transition-transform duration-500 ease-out-quart hover:scale-[1.04] motion-reduce:transform-none"
                  />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
