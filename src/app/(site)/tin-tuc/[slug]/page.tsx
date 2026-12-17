import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { SmartImage } from "@/components/ui/SmartImage";
import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RichText } from "@/components/ui/RichText";
import { Breadcrumbs } from "@/components/shared/PageHeader";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsCard, formatDate } from "@/components/news/NewsCard";
import { getI18n } from "@/lib/i18n/server";
import { getNewsPostBySlug, getPublishedNews } from "@/lib/content/posts";
import { getLogoUrls } from "@/lib/content/site-images";
import { richTextToPlain } from "@/lib/content/rich-text";
import { SITE_NAME, absoluteUrl, pageMetadata, summarize } from "@/lib/content/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  // getNewsPostBySlug is cached per request: the page below reuses this read.
  const [{ t }, post] = await Promise.all([getI18n(), getNewsPostBySlug(slug)]);
  if (!post) return { title: t.newsPage.postFallbackTitle.replace(/\s*\|.*$/, "") };
  return pageMetadata({
    title: post.title,
    description: summarize(post.excerpt || richTextToPlain(post.body)),
    path: `/tin-tuc/${post.slug}`,
    image: post.cover_image,
    imageAlt: post.title,
    type: "article",
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
  });
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params;
  const [{ t, locale }, post, all, logos] = await Promise.all([
    getI18n(),
    getNewsPostBySlug(slug),
    getPublishedNews(),
    getLogoUrls(),
  ]);
  if (!post) notFound();

  const date = formatDate(post.published_at, locale);
  const more = all.filter((p) => p.id !== post.id).slice(0, 3);
  const url = absoluteUrl(`/tin-tuc/${post.slug}`);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "NewsArticle",
          headline: post.title,
          description: summarize(post.excerpt || richTextToPlain(post.body)),
          ...(post.cover_image ? { image: [absoluteUrl(post.cover_image)] } : {}),
          ...(post.published_at ? { datePublished: post.published_at } : {}),
          dateModified: post.updated_at,
          mainEntityOfPage: url,
          publisher: { "@type": "Organization", name: SITE_NAME, logo: { "@type": "ImageObject", url: absoluteUrl(logos.dark) } },
        }}
      />
      <article>
        <Container width="narrow" className="pt-6 sm:pt-10">
          <Breadcrumbs
            className="mb-8"
            items={[
              { label: t.nav.home, href: "/" },
              { label: t.nav.news, href: "/tin-tuc" },
              { label: post.title },
            ]}
          />
          <header className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-3 text-small text-ink-2">
              {post.tag && <Badge tone="accent">{post.tag}</Badge>}
              {date && (
                <span>
                  {t.newsPage.publishedOn} <time dateTime={post.published_at ?? undefined}>{date}</time>
                </span>
              )}
            </div>
            <h1 className="font-display text-h1 font-semibold text-balance text-ink">{post.title}</h1>
            {post.excerpt && <p className="text-lead text-ink-2">{post.excerpt}</p>}
          </header>
        </Container>

        {post.cover_image && (
          <Container className="mt-10 max-w-5xl">
            <div className="relative aspect-[16/9] overflow-hidden rounded-panel bg-sunken">
              <SmartImage
                src={post.cover_image}
                alt={post.title}
                fill
                preload
                fetchPriority="high"
                loading="eager"
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="object-cover"
              />
            </div>
          </Container>
        )}

        <Container width="narrow" className="py-12 sm:py-16">
          <RichText source={post.body} />
          <div className="mt-12 border-t border-line pt-8">
            <LinkButton href="/tin-tuc" variant="outline">
              <Icon name="arrowLeft" size={18} />
              {t.newsPage.backToList}
            </LinkButton>
          </div>
        </Container>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-news" className="border-t border-line bg-sunken py-section">
          <Container>
            <h2 id="more-news" className="mb-8 font-display text-h2 font-semibold text-ink">
              {t.home.news.title}
            </h2>
            <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((p) => (
                <li key={p.id}>
                  <NewsCard post={p} locale={locale} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
