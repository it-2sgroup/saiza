"use server";

import { getMyCapabilities } from "@/lib/admin/capabilities";
import { likePattern } from "@/lib/admin/searchText";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type SearchHit = {
  kind: "product" | "news" | "job" | "staff";
  id: string;
  title: string;
  subtitle: string | null;
  href: string;
};

const PER_KIND = 5;

/**
 * Command palette search (Ctrl+K). Each kind is only searched when the
 * signed-in role may open that section — the same checks the list pages use —
 * so the palette never reveals a title the person could not see anyway.
 */
export async function searchAdmin(query: string): Promise<SearchHit[]> {
  const session = await getMyCapabilities();
  if (!session) return [];
  const pattern = likePattern(String(query ?? ""));
  if (!pattern) return [];
  const { caps } = session;

  const supabase = await createClient();
  const tasks: Promise<SearchHit[]>[] = [];

  if (caps.canContent) {
    tasks.push(
      (async () => {
        const { data } = await supabase
          .from("products")
          .select("id, name_vi, tag_vi")
          .ilike("name_vi", pattern)
          .order("sort_order")
          .limit(PER_KIND);
        return (data ?? []).map((p) => ({
          kind: "product" as const,
          id: p.id as string,
          title: p.name_vi as string,
          subtitle: (p.tag_vi as string) || null,
          href: `/admin/san-pham/${p.id}`,
        }));
      })(),
      (async () => {
        const { data } = await supabase
          .from("news_posts")
          .select("id, title, status")
          .ilike("title", pattern)
          .order("updated_at", { ascending: false })
          .limit(PER_KIND);
        return (data ?? []).map((p) => ({
          kind: "news" as const,
          id: p.id as string,
          title: p.title as string,
          subtitle: p.status === "published" ? "Đã xuất bản" : "Nháp",
          href: `/admin/tin-tuc/${p.id}`,
        }));
      })(),
      (async () => {
        const { data } = await supabase
          .from("job_posts")
          .select("id, title, status, location")
          .ilike("title", pattern)
          .order("updated_at", { ascending: false })
          .limit(PER_KIND);
        const label: Record<string, string> = { draft: "Nháp", open: "Đang tuyển", closed: "Đã đóng" };
        return (data ?? []).map((j) => ({
          kind: "job" as const,
          id: j.id as string,
          title: j.title as string,
          subtitle: [label[j.status as string], j.location].filter(Boolean).join(" · ") || null,
          href: `/admin/tuyen-dung/${j.id}`,
        }));
      })(),
    );
  }

  if (caps.canManageStaff) {
    tasks.push(
      (async () => {
        const { data } = await createAdminClient()
          .from("profiles")
          .select("id, full_name, department")
          .ilike("full_name", pattern)
          .order("full_name")
          .limit(PER_KIND);
        return (data ?? []).map((p) => ({
          kind: "staff" as const,
          id: p.id as string,
          title: p.full_name as string,
          subtitle: (p.department as string) || null,
          href: `/admin/nhan-su?q=${encodeURIComponent(p.full_name as string)}`,
        }));
      })(),
    );
  }

  const results = await Promise.allSettled(tasks);
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}
