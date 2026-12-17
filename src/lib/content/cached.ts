import "server-only";
import { unstable_cache } from "next/cache";
import type { ContentTag } from "./cacheTags";

// Safety net only: admin edits invalidate their tag at once (invalidateContent
// in cacheTags.ts). This bounds how stale a page can get if a write path ever
// forgets to.
const REVALIDATE_SECONDS = 900;

/**
 * Wraps a public Supabase read in Next's data cache, tagged so the admin can
 * invalidate it, and makes it fail soft.
 *
 * `read` must THROW on a Supabase error (not return a fallback itself):
 * a thrown read is not cached, so the next request retries, while this
 * wrapper hands the page the `fallback` for now. A public page therefore
 * never crashes because Supabase is down, and a failure is never cached as
 * if it were the real content.
 */
export function cachedRead<Args extends unknown[], T>(
  key: string,
  tags: ContentTag[],
  read: (...args: Args) => Promise<T>,
  fallback: (...args: Args) => NoInfer<T>,
): (...args: Args) => Promise<T> {
  const cached = unstable_cache(read, [key], { tags, revalidate: REVALIDATE_SECONDS });
  return async (...args: Args) => {
    try {
      return await cached(...args);
    } catch (err) {
      // Supabase errors are plain objects with a message, not Error instances.
      const message = err && typeof err === "object" && "message" in err ? String(err.message) : String(err);
      console.warn(`[content] ${key}: using fallback (${message})`);
      return fallback(...args);
    }
  };
}
