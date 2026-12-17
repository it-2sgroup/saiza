import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { likePattern } from "@/lib/admin/searchText";
import { listHref, listRange, parseListParams, totalPages, type ListConfig, type RawSearchParams } from "@/lib/admin/listParams";
import { PageHeader } from "../PageHeader";
import { NoPermission } from "../NoPermission";
import { btnClasses } from "../controls";
import { JobsTable, type JobRow } from "./JobsTable";

const CONFIG: ListConfig<"updated_at" | "title" | "status", "status"> = {
  sortable: ["updated_at", "title", "status"],
  defaultSort: "updated_at",
  defaultDir: "desc",
  filters: { status: ["draft", "open", "closed"] },
};

export default async function AdminJobsListPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tuyển dụng" />;
  const { caps } = session;

  const params = parseListParams(await searchParams, CONFIG);
  const { from, to } = listRange(params);
  const pattern = likePattern(params.q);
  const supabase = await createClient();

  let rowsQuery = supabase
    .from("job_posts")
    .select("id, slug, title, department, location, status, updated_at", { count: "exact" });
  if (pattern) rowsQuery = rowsQuery.ilike("title", pattern);
  if (params.filters.status) rowsQuery = rowsQuery.eq("status", params.filters.status);
  rowsQuery = rowsQuery.order(params.sort, { ascending: params.dir === "asc" }).order("id").range(from, to);

  const countFor = (status?: string) => {
    let q = supabase.from("job_posts").select("id", { count: "exact", head: true });
    if (pattern) q = q.ilike("title", pattern);
    if (status) q = q.eq("status", status);
    return q;
  };

  const [{ data, count }, all, open, draft, closed] = await Promise.all([
    rowsQuery,
    countFor(),
    countFor("open"),
    countFor("draft"),
    countFor("closed"),
  ]);
  const total = count ?? 0;
  if ((data ?? []).length === 0 && total > 0 && params.page > 1) {
    redirect(listHref("/admin/tuyen-dung", params, CONFIG, { page: totalPages(total, params.pageSize) }));
  }

  return (
    <div>
      <PageHeader
        title="Tuyển dụng"
        description="Tin đang tuyển hiện ở mục Tuyển dụng trên website. Ngừng tuyển để ẩn tin mà vẫn giữ lại nội dung."
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tuyển dụng" }]}
        actions={
          <Link href="/admin/tuyen-dung/moi" className={btnClasses("primary")}>
            + Thêm tin tuyển dụng
          </Link>
        }
      />
      <JobsTable
        rows={(data ?? []) as JobRow[]}
        total={total}
        params={params}
        config={CONFIG}
        counts={{ all: all.count ?? 0, open: open.count ?? 0, draft: draft.count ?? 0, closed: closed.count ?? 0 }}
        allowPublish={caps.canPublish}
        allowDelete={caps.canDelete}
      />
    </div>
  );
}
