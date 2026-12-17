import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { NewsCard } from "@/components/news/NewsCard";
import type { PublicNewsPost } from "@/lib/content/posts";
import type { Dictionary, Locale } from "@/lib/i18n/types";

export function NewsPreview({ t, locale, posts }: { t: Dictionary; locale: Locale; posts: PublicNewsPost[] }) {
  if (posts.length === 0) return null;
  return (
    <section aria-labelledby="news-title" className="border-t border-line py-section">
      <Container>
        <SectionHeading
          id="news-title"
          eyebrow={t.home.news.eyebrow}
          title={t.home.news.title}
          className="reveal mb-10"
          action={
            <LinkButton href="/tin-tuc" variant="outline">
              {t.home.news.viewAll.replace(/\s*→\s*$/, "")}
              <Icon name="arrowRight" size={18} />
            </LinkButton>
          }
        />
        <ul className="reveal-stagger grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.slice(0, 3).map((post) => (
            <li key={post.id}>
              <NewsCard post={post} locale={locale} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
