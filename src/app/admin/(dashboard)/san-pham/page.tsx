import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getMyCapabilities } from "@/lib/admin/capabilities";
import { likePattern } from "@/lib/admin/searchText";
import { listHref, listRange, parseListParams, totalPages, type ListConfig, type RawSearchParams } from "@/lib/admin/listParams";
import { PageHeader } from "../PageHeader";
import { NoPermission } from "../NoPermission";
import { btnClasses } from "../controls";
import { ProductsTable, type ProductListRow } from "./ProductsTable";

const CONFIG: ListConfig<"sort_order" | "name_vi" | "updated_at"> = {
  sortable: ["sort_order", "name_vi", "updated_at"],
  defaultSort: "sort_order",
  defaultDir: "asc",
};

export default async function AdminProductsListPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const session = await getMyCapabilities();
  if (!session || !session.caps.canContent) return <NoPermission what="mục Sản phẩm" />;
  const { caps } = session;

  const params = parseListParams(await searchParams, CONFIG);
  const { from, to } = listRange(params);
  const pattern = likePattern(params.q);
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("id, slug, image_url, name_vi, tag_vi, volume, updated_at", { count: "exact" });
  if (pattern) query = query.ilike("name_vi", pattern);
  const { data, count } = await query
    .order(params.sort, { ascending: params.dir === "asc" })
    .order("id")
    .range(from, to);

  const total = count ?? 0;
  if ((data ?? []).length === 0 && total > 0 && params.page > 1) {
    redirect(listHref("/admin/san-pham", params, CONFIG, { page: totalPages(total, params.pageSize) }));
  }

  return (
    <div>
      <PageHeader
        title="Sản phẩm"
        description="Sản phẩm hiển thị ở trang Sản phẩm của website, theo thứ tự trong danh sách này."
        crumbs={[{ label: "Tổng quan", href: "/admin" }, { label: "Sản phẩm" }]}
        actions={
          caps.canPublish ? (
            <Link href="/admin/san-pham/moi" className={btnClasses("primary")}>
              + Thêm sản phẩm
            </Link>
          ) : undefined
        }
      />
      <ProductsTable
        rows={(data ?? []) as ProductListRow[]}
        total={total}
        params={params}
        config={CONFIG}
        allowEdit={caps.canPublish}
        allowDelete={caps.canDelete}
      />
    </div>
  );
}
