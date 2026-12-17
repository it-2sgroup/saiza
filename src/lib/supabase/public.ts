import "server-only";
import { createClient as createSupabaseClient, type SupabaseClient } from "@supabase/supabase-js";

// Cookie-less, anonymous client for PUBLIC reads only (site text, products,
// published news…). Unlike lib/supabase/server.ts it never touches
// cookies(), so its queries can run inside unstable_cache() and be shared by
// every visitor instead of hitting Supabase on each page view. It only ever
// sees what RLS lets the anonymous role read.
//
// Fail fast: every request gets a timeout and postgrest's automatic retries
// (1 s + 2 s + 4 s back-off on network errors) are off. If Supabase is slow or
// unreachable the public fetchers serve the built-in defaults at once instead
// of holding the page; a failed read is not cached, so the next request
// simply tries again.
const REQUEST_TIMEOUT_MS = 5000;

let client: SupabaseClient | null = null;

export function createPublicClient(): SupabaseClient {
  client ??= createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      db: { retry: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS) }),
      },
    },
  );
  return client;
}
