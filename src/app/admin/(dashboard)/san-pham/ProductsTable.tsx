"use client";

import Link from "next/link";
import type { ListConfig, ListParams } from "@/lib/admin/listParams";
import { DataTable, adminColumnHelper, type AdminColumn } from "../DataTable";
import { EmptyState } from "../EmptyState";
import { ConfirmButton } from "../ConfirmButton";
import { btnClasses } from "../controls";
import { useToast } from "../ToastProvider";
import { deleteProducts } from "./actions";

export type ProductListRow = {
  id: string;
  slug: string;
  image_url: string;
  name_vi: string;
  tag_vi: string;
  volume: string | null;
  updated_at: string | null;
};

const col = adminColumnHelper<ProductListRow>();

export function ProductsTable({
  rows,
  total,
  params,
  config,
  allowEdit,
  allowDelete,
}: {
  rows: ProductListRow[];
  total: number;
  params: ListParams;
  config: ListConfig;
  allowEdit: boolean;
  allowDelete: boolean;
}) {
  const toast = useToast();

  const columns: AdminColumn<ProductListRow>[] = [
    col.accessor("name_vi", {
      header: "Sản phẩm",
      meta: { sortKey: "name_vi" },
      cell: ({ row }) => {
        const p = row.original;
        return (
          <div className="flex min-w-[260px] items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- Storage/arbitrary host */}
            <img src={p.image_url} alt="" loading="lazy" className="h-12 w-12 flex-shrink-0 rounded-md bg-wash object-contain p-1" />
            <div className="flex min-w-0 flex-col">
              {allowEdit ? (
                <Link href={`/admin/san-pham/${p.id}`} className="line-clamp-2 font-medium text-ink hover:text-accent hover:underline">
                  {p.name_vi}
                </Link>
              ) : (
                <span className="line-clamp-2 font-medium text-ink">{p.name_vi}</span>
              )}
              {p.tag_vi && <span className="text-xs text-ink-2">{p.tag_vi}</span>}
            </div>
          </div>
        );
      },
    }),
    col.accessor("volume", {
      header: "Dung tích",
      meta: { className: "w-[120px] text-ink-2" },
      cell: ({ getValue }) => getValue() || "—",
    }),
    col.accessor("updated_at", {
      header: "Cập nhật",
      meta: { sortKey: "updated_at", firstDir: "desc", className: "w-[130px] whitespace-nowrap text-ink-2" },
      cell: ({ getValue }) => {
        const v = getValue();
        return v ? new Date(v).toLocaleDateString("vi-VN") : "—";
      },
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">Thao tác</span>,
      meta: { align: "right", className: "w-[180px]" },
      cell: ({ row }) => (
        <div className="flex justify-end gap-1.5">
          <a href={`/san-pham/${row.original.slug}`} target="_blank" rel="noopener noreferrer" className={btnClasses("ghost", "sm")}>
            Xem trên web ↗
          </a>
          {allowEdit && (
            <Link href={`/admin/san-pham/${row.original.id}`} className={btnClasses("secondary", "sm")}>
              Sửa
            </Link>
          )}
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      label="Danh sách sản phẩm"
      rows={rows}
      total={total}
      params={params}
      config={config}
      columns={columns}
      getRowId={(r) => r.id}
      searchPlaceholder="Tìm theo tên sản phẩm…"
      bulkActions={
        allowDelete
          ? (ids, clear) => (
              <ConfirmButton
                title={`Xoá ${ids.length} sản phẩm?`}
                description="Sản phẩm bị xoá sẽ biến mất khỏi website ngay và không khôi phục được."
                confirmLabel={`Xoá ${ids.length} sản phẩm`}
                onConfirm={async () => {
                  const result = await deleteProducts(ids);
                  if (result.error) toast.error(result.error);
                  else {
                    toast.success(`Đã xoá ${ids.length} sản phẩm.`);
                    clear();
                  }
                }}
              >
                Xoá
              </ConfirmButton>
            )
          : undefined
      }
      emptyState={
        <EmptyState
          title="Chưa có sản phẩm nào"
          description={allowEdit ? "Thêm sản phẩm đầu tiên để nó hiện ở trang Sản phẩm của website." : "Nhờ biên tập viên hoặc quản trị viên thêm sản phẩm."}
          actionHref={allowEdit ? "/admin/san-pham/moi" : undefined}
          actionLabel={allowEdit ? "Thêm sản phẩm đầu tiên" : undefined}
        />
      }
    />
  );
}
