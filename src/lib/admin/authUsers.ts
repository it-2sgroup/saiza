import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/admin";

export type AuthUserSummary = {
  id: string;
  email: string | null;
  email_confirmed_at: string | null;
};

const PER_PAGE = 1000;
// Hard stop so a misbehaving API can never loop forever (100k accounts).
const MAX_PAGES = 100;

/**
 * Every sign-in account (id, email, confirmed or still a pending invite).
 * auth.admin.listUsers() returns only 50 users unless told otherwise, so
 * Nhân sự and the Lark page silently lost everyone after the 50th; this pages
 * through all of them, 1000 at a time. Deduplicated per request.
 */
export const listAllAuthUsers = cache(async (): Promise<AuthUserSummary[]> => {
  const admin = createAdminClient();
  const users: AuthUserSummary[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: PER_PAGE });
    if (error || !data) break;
    for (const u of data.users) {
      users.push({ id: u.id, email: u.email ?? null, email_confirmed_at: u.email_confirmed_at ?? null });
    }
    if (data.users.length < PER_PAGE) break;
  }
  return users;
});
