import { jsonLd } from "@/lib/content/seo";

/** Structured data for search engines. The data is our own (never user HTML) and "<" is escaped. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
