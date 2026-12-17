import "server-only";
import { revalidateTag } from "next/cache";

// One tag per kind of public content. The public site caches its Supabase
// reads under these tags (unstable_cache with `tags`), and every admin
// action that changes that content calls invalidateContent() with the same
// tag, so a published change shows on the site at once while ordinary visits
// are served from the cache instead of querying Supabase every time.
export const CONTENT_TAGS = {
  text: "content:text",
  config: "content:config",
  images: "content:images",
  products: "content:products",
  news: "content:news",
  jobs: "content:jobs",
} as const;

export type ContentTag = (typeof CONTENT_TAGS)[keyof typeof CONTENT_TAGS];

// expire: 0 = the next request fetches fresh data instead of being served the
// stale copy; in a Server Action it also refreshes the editor's own page.
export function invalidateContent(...tags: ContentTag[]): void {
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
}
