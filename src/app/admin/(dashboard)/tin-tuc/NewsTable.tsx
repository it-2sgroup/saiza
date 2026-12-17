"use client";

import Link from "next/link";
import type { ListConfig, ListParams } from "@/lib/admin/listParams";
import type { PostStatus } from "@/lib/admin/types";
import { DataTable, adminColumnHelper, type AdminColumn } from "../DataTable";
import { EmptyState } from "../EmptyState";
import { ConfirmButton } from "../ConfirmButton";
import { Btn, btnClasses } from "../controls";
import { useToast } from "../ToastProvider";
import { useUndoableStatus } from "../useUndoableStatus";
import { deleteNewsPosts, setNewsStatus } from "./actions";

export type NewsRow = {
  id: string;
  slug: string;
  title: string;
  tag: string | null;
  status: PostStatus;
  cover_image: string | null;
  updated_at: string;
};

const STATUS_LABEL: Record<PostStatus, string> = { draft: "Nháp", published: "Đã xuất bản" };
const col = adminColumnHelper<NewsRow>();

export function NewsTable({
  rows,
  total,
  params,
  config,
  counts,
  allowPublish,
  allowDelete,
}: {
  rows: NewsRow[];
  total: number;
  params: ListParams;
  config: ListConfig;
  counts: { all: number; draft: number; published: number };
  allowPublish: boolean;
  allowDelete: boolean;
}) {
  const toast = useToast();
  const { rows: shown, changeStatus, pending } = useUndoableStatus(rows, setNewsStatus, (s) => STATUS_LABEL[s]);

  const columns: AdminColumn<NewsRow>[] = [
    col.accessor("title", {
      header: "Bài viết",
      meta: { sortKey: "title" },
      cell: ({ row }) => {
        const post = row.original;
        return (
          <div className="flex min-w-[260px] items-center gap-3">
            {post.cover_image ? (
              // eslint-disable-next-line @next/next/no-img-element -- Storage/arbitrary host
              <img src={post.cover_image} alt="" loading="lazy" className="h-11 w-16 flex-shrink-0 rounded-md bg-wash object-cover" />
            ) : (
              <span aria-hidden className="flex h-11 w-16 flex-shrink-0 items-center justify-center rounded-md bg-wash text-xs text-ink-2">
                Không ảnh
              </span>
            )}
            <div className="flex min-w-0 flex-col">
              <Link href={`/admin/tin-tuc/${post.id}`} className="line-clamp-2 font-medium text-ink hover:text-accent hover:underline">
                {post.title}
              </Link>
              {post.tag && <span className="text-xs text-ink-2">{post.tag}</span>}
            </div>
          </div>
        );
      },
    }),
    col.accessor("status", {
      header: "Trạng thái",
      meta: { sortKey: "status", className: "w-[200px]" },
      cell: ({ row }) => {
        const post = row.original;
        const published = post.status === "published";
        return (
          <div className="flex items-center gap-2">
            <span className={`admin-pill ${published ? "admin-pill--success" : "admin-pill--neutral"}`}>{STATUS_LABEL[post.status]}</span>
            {allowPublish && (
              <Btn size="sm" variant="ghost" disabled={pending} onClick={() => changeStatus([post.id], published ? "draft" : "published")}>
                {published ? "Gỡ xuống" : "Xuất bản"}
              </Btn>
            )}
          </div>
        );
      },
    }),
    col.accessor("updated_at", {
      header: "Cập nhật",
      meta: { sortKey: "updated_at", firstDir: "desc", className: "w-[130px] whitespace-nowrap text-ink-2" },
      cell: ({ getValue }) => new Date(getValue()).toLocaleDateString("vi-VN"),
    }),
    col.display({
      id: "actions",
      header: () => <span className="sr-only">Thao tác</span>,
      meta: { align: "right", className: "w-[180px]" },
      cell: ({ row }) => (
        <div className="flex justify-end gap-1.5">
          {row.original.status === "published" && (
            <a href={`/tin-tuc/${row.original.slug}`} target="_blank" rel="noopener noreferrer" className={btnClasses("ghost", "sm")}>
              Xem trên web ↗
            </a>
          )}
          <Link href={`/admin/tin-tuc/${row.original.id}`} className={btnClasses("secondary", "sm")}>
            Sửa
          </Link>
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      label="Danh sách bài viết"
      rows={shown}
      total={total}
      params={params}
      config={config}
      columns={columns}
      getRowId={(r) => r.id}
      searchPlaceholder="Tìm theo tiêu đề…"
      filterKey="status"
      filterTabs={[
        { value: "", label: "Tất cả", count: counts.all },
        { value: "published", label: "Đã xuất bản", count: counts.published },
        { value: "draft", label: "Nháp", count: counts.draft },
      ]}
      bulkActions={
        allowPublish || allowDelete
          ? (ids, clear) => (
              <>
                {allowPublish && (
                  <>
                    <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "published", clear)}>
                      Xuất bản
                    </Btn>
                    <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "draft", clear)}>
                      Chuyển về nháp
                    </Btn>
                  </>
                )}
                {allowDelete && (
                  <ConfirmButton
                    title={`Xoá ${ids.length} bài viết?`}
                    description="Bài viết bị xoá sẽ biến mất khỏi website và không khôi phục được. Nếu chỉ muốn ẩn tạm, hãy dùng “Chuyển về nháp”."
                    confirmLabel={`Xoá ${ids.length} bài`}
                    onConfirm={async () => {
                      const result = await deleteNewsPosts(ids);
                      if (result.error) toast.error(result.error);
                      else {
                        toast.success(`Đã xoá ${ids.length} bài viết.`);
                        clear();
                      }
                    }}
                  >
                    Xoá
                  </ConfirmButton>
                )}
              </>
            )
          : undefined
      }
      emptyState={
        <EmptyState
          title="Chưa có bài viết nào"
          description="Bài viết đầu tiên sẽ hiện ở mục Tin tức trên website sau khi bạn xuất bản."
          actionHref="/admin/tin-tuc/moi"
          actionLabel="Viết bài đầu tiên"
        />
      }
    />
  );
}
