import Link from "next/link";
import { SmartImage } from "@/components/ui/SmartImage";
import { Badge } from "@/components/ui/Badge";
import { cx } from "@/components/ui/cx";
import type { PublicNewsPost } from "@/lib/content/posts";
import type { Locale } from "@/lib/i18n/types";

export function formatDate(iso: string | null, locale: Locale) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "2-digit",
    month: locale === "vi" ? "2-digit" : "short",
    year: "numeric",
    timeZone: "Asia/Ho_Chi_Minh",
  });
}

export function NewsCard({
  post,
  locale,
  featured = false,
  headingLevel = "h3",
  sizes,
}: {
  post: PublicNewsPost;
  locale: Locale;
  featured?: boolean;
  headingLevel?: "h2" | "h3";
  sizes: string;
}) {
  const Heading = headingLevel;
  const date = formatDate(post.published_at, locale);
  return (
    <article className="group relative flex h-full flex-col gap-4">
      <div className={cx("relative overflow-hidden rounded-card bg-sunken", featured ? "aspect-[16/10]" : "aspect-[4/3]")}>
        {post.cover_image ? (
          <SmartImage
            src={post.cover_image}
            alt=""
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-500 ease-out-quart group-hover:scale-[1.03] motion-reduce:transform-none"
          />
        ) : (
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-wash to-sunken" />
        )}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3 text-small text-ink-2">
          {post.tag && <Badge tone="accent">{post.tag}</Badge>}
          {date && <time dateTime={post.published_at ?? undefined}>{date}</time>}
        </div>
        <Heading className={cx("font-semibold text-ink text-pretty", featured ? "font-display text-h3" : "text-lg leading-snug")}>
          <Link
            href={`/tin-tuc/${post.slug}`}
            className="after:absolute after:inset-0 hover:text-accent focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-accent focus-visible:after:outline-solid"
          >
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && <p className="line-clamp-3 text-small text-ink-2">{post.excerpt}</p>}
      </div>
    </article>
  );
}
