import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { likePattern } from "@/lib/admin/searchText";
import { listHref, listRange, parseListParams, totalPages, type ListConfig, type RawSearchParams } from "@/lib/admin/listParams";
import { PageHeader } from "../PageHeader";
import { NoPermission } from "../NoPermission";
import { btnClasses } from "../controls";
import { NewsTable, type NewsRow } from "./NewsTable";

const CONFIG: ListConfig<"updated_at" | "title" | "status", "status"> = {
  sortable: ["updated_at", "title", "status"],
  defaultSort: "updated_at",
  defaultDir: "desc",
  filters: { status: ["draft", "published"] },
};

export default async function AdminNewsListPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Tin tức" />;
  const { caps } = session;

  const params = parseListParams(await searchParams, CONFIG);
  const { from, to } = listRange(params);
  const pattern = likePattern(params.q);
  const supabase = await createClient();

  // One page of rows (with the total) plus the per-status counts for the
  // tabs, all in parallel; only the columns the table shows are read.
  let rowsQuery = supabase
    .from("news_posts")
    .select("id, slug, title, tag, status, cover_image, updated_at", { count: "exact" });
  if (pattern) rowsQuery = rowsQuery.ilike("title", pattern);
  if (params.filters.status) rowsQuery = rowsQuery.eq("status", params.filters.status);
  rowsQuery = rowsQuery.order(params.sort, { ascending: params.dir === "asc" }).order("id").range(from, to);

  const countFor = (status?: string) => {
    let q = supabase.from("news_posts").select("id", { count: "exact", head: true });
    if (pattern) q = q.ilike("title", pattern);
    if (status) q = q.eq("status", status);
    return q;
  };

  const [{ data, count }, all, drafts, published] = await Promise.all([
    rowsQuery,
    countFor(),
    countFor("draft"),
    countFor("published"),
  ]);
  const total = count ?? 0;
  if ((data ?? []).length === 0 && total > 0 && params.page > 1) {
    redirect(listHref("/admin/tin-tuc", params, CONFIG, { page: totalPages(total, params.pageSize) }));
  }

  return (
    <div>
      <PageHeader
        title="Tin tức"
        description="Bài viết hiển thị ở mục Tin tức trên website. Bài ở trạng thái Nháp chỉ người trong khu quản trị nhìn thấy."
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Tin tức" }]}
        actions={
          <Link href="/admin/tin-tuc/moi" className={btnClasses("primary")}>
            + Viết bài mới
          </Link>
        }
      />
      <NewsTable
        rows={(data ?? []) as NewsRow[]}
        total={total}
        params={params}
        config={CONFIG}
        counts={{ all: all.count ?? 0, draft: drafts.count ?? 0, published: published.count ?? 0 }}
        allowPublish={caps.canPublish}
        allowDelete={caps.canDelete}
      />
    </div>
  );
}
