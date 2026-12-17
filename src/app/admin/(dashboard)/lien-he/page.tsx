import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { likePattern, orIlike } from "@/lib/admin/searchText";
import { listHref, listRange, parseListParams, totalPages, type ListConfig, type RawSearchParams } from "@/lib/admin/listParams";
import { PageHeader } from "../PageHeader";
import { NoPermission } from "../NoPermission";
import { ContactsTable, type ContactRow } from "./ContactsTable";

const CONFIG: ListConfig<"created_at" | "name" | "status", "status"> = {
  sortable: ["created_at", "name", "status"],
  defaultSort: "created_at",
  defaultDir: "desc",
  filters: { status: ["new", "contacted", "archived"] },
};

const SEARCH_COLUMNS = ["name", "phone", "email", "region"] as const;

export default async function AdminContactInboxPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canViewInbox) return <NoPermission what="hộp thư liên hệ" />;

  const params = parseListParams(await searchParams, CONFIG);
  const { from, to } = listRange(params);
  const pattern = likePattern(params.q);
  const supabase = await createClient();

  let rowsQuery = supabase
    .from("contact_submissions")
    .select("id, name, phone, email, region, message, status, created_at", { count: "exact" });
  if (pattern) rowsQuery = rowsQuery.or(orIlike(SEARCH_COLUMNS, pattern));
  if (params.filters.status) rowsQuery = rowsQuery.eq("status", params.filters.status);
  rowsQuery = rowsQuery.order(params.sort, { ascending: params.dir === "asc" }).order("id").range(from, to);

  const countFor = (status?: string) => {
    let q = supabase.from("contact_submissions").select("id", { count: "exact", head: true });
    if (pattern) q = q.or(orIlike(SEARCH_COLUMNS, pattern));
    if (status) q = q.eq("status", status);
    return q;
  };

  const [{ data, count }, all, fresh, contacted, archived] = await Promise.all([
    rowsQuery,
    countFor(),
    countFor("new"),
    countFor("contacted"),
    countFor("archived"),
  ]);
  const total = count ?? 0;
  if ((data ?? []).length === 0 && total > 0 && params.page > 1) {
    redirect(listHref("/admin/lien-he", params, CONFIG, { page: totalPages(total, params.pageSize) }));
  }

  return (
    <div>
      <PageHeader
        title="Hộp thư liên hệ"
        description="Yêu cầu khách gửi từ form Liên hệ trên website. Gọi lại khách xong thì đánh dấu “Đã liên hệ” để cả nhóm biết."
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Hộp thư liên hệ" }]}
      />
      <ContactsTable
        rows={(data ?? []) as ContactRow[]}
        total={total}
        params={params}
        config={CONFIG}
        counts={{ all: all.count ?? 0, new: fresh.count ?? 0, contacted: contacted.count ?? 0, archived: archived.count ?? 0 }}
      />
    </div>
  );
}
