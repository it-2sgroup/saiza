import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { NewsCard } from "@/components/news/NewsCard";
import { getI18n } from "@/lib/i18n/server";
import { getPublishedNews } from "@/lib/content/posts";
import { pageMetadata } from "@/lib/content/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return pageMetadata({ title: t.newsPage.title, description: t.newsPage.subtitle, path: "/tin-tuc" });
}

export default async function NewsPage() {
  const [{ t, locale }, posts] = await Promise.all([getI18n(), getPublishedNews()]);
  const [lead, ...rest] = posts;

  return (
    <>
      <PageHeader
        eyebrow={t.newsPage.eyebrow}
        title={t.newsPage.title}
        subtitle={t.newsPage.subtitle}
        crumbs={[{ label: t.nav.home, href: "/" }, { label: t.nav.news }]}
      />
      <Container className="pb-section">
        {!lead ? (
          <p className="rounded-card bg-sunken p-8 text-ink-2">{t.newsPage.empty}</p>
        ) : (
          <>
            <div className="mb-14 grid">
              <NewsCard post={lead} locale={locale} featured headingLevel="h2" sizes="(min-width: 1280px) 1216px, 100vw" />
            </div>
            {rest.length > 0 && (
              <ul className="reveal-stagger grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((post) => (
                  <li key={post.id}>
                    <NewsCard
                      post={post}
                      locale={locale}
                      headingLevel="h2"
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Container>
    </>
  );
}
