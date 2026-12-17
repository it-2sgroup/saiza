"use client";

import Link from "next/link";
import type { ListConfig, ListParams } from "@/lib/admin/listParams";
import type { JobStatus } from "@/lib/admin/types";
import { DataTable, adminColumnHelper, type AdminColumn } from "../DataTable";
import { EmptyState } from "../EmptyState";
import { ConfirmButton } from "../ConfirmButton";
import { Btn, btnClasses } from "../controls";
import { useToast } from "../ToastProvider";
import { useUndoableStatus } from "../useUndoableStatus";
import { deleteJobPosts, setJobStatus } from "./actions";

export type JobRow = {
  id: string;
  slug: string;
  title: string;
  department: string | null;
  location: string | null;
  status: JobStatus;
  updated_at: string;
};

const STATUS_LABEL: Record<JobStatus, string> = { draft: "Nháp", open: "Đang tuyển", closed: "Đã đóng" };
const STATUS_PILL: Record<JobStatus, string> = {
  draft: "admin-pill--neutral",
  open: "admin-pill--success",
  closed: "admin-pill--warning",
};
const col = adminColumnHelper<JobRow>();

export function JobsTable({
  rows,
  total,
  params,
  config,
  counts,
  allowPublish,
  allowDelete,
}: {
  rows: JobRow[];
  total: number;
  params: ListParams;
  config: ListConfig;
  counts: { all: number; open: number; draft: number; closed: number };
  allowPublish: boolean;
  allowDelete: boolean;
}) {
  const toast = useToast();
  const { rows: shown, changeStatus, pending } = useUndoableStatus(rows, setJobStatus, (s) => STATUS_LABEL[s]);

  const columns: AdminColumn<JobRow>[] = [
    col.accessor("title", {
      header: "Vị trí",
      meta: { sortKey: "title" },
      cell: ({ row }) => {
        const job = row.original;
        return (
          <div className="flex min-w-[240px] flex-col">
            <Link href={`/admin/tuyen-dung/${job.id}`} className="font-medium text-ink hover:text-accent hover:underline">
              {job.title}
            </Link>
            <span className="text-xs text-ink-2">{[job.department, job.location].filter(Boolean).join(" · ") || "—"}</span>
          </div>
        );
      },
    }),
    col.accessor("status", {
      header: "Trạng thái",
      meta: { sortKey: "status", className: "w-[230px]" },
      cell: ({ row }) => {
        const job = row.original;
        return (
          <div className="flex items-center gap-2">
            <span className={`admin-pill ${STATUS_PILL[job.status]}`}>{STATUS_LABEL[job.status]}</span>
            {allowPublish && job.status === "open" && (
              <Btn size="sm" variant="ghost" disabled={pending} onClick={() => changeStatus([job.id], "closed")}>
                Ngừng tuyển
              </Btn>
            )}
            {allowPublish && job.status !== "open" && (
              <Btn size="sm" variant="ghost" disabled={pending} onClick={() => changeStatus([job.id], "open")}>
                Mở tuyển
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
          {row.original.status === "open" && (
            <a href={`/tuyen-dung/${row.original.slug}`} target="_blank" rel="noopener noreferrer" className={btnClasses("ghost", "sm")}>
              Xem trên web ↗
            </a>
          )}
          <Link href={`/admin/tuyen-dung/${row.original.id}`} className={btnClasses("secondary", "sm")}>
            Sửa
          </Link>
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      label="Danh sách tin tuyển dụng"
      rows={shown}
      total={total}
      params={params}
      config={config}
      columns={columns}
      getRowId={(r) => r.id}
      searchPlaceholder="Tìm theo tên vị trí…"
      filterKey="status"
      filterTabs={[
        { value: "", label: "Tất cả", count: counts.all },
        { value: "open", label: "Đang tuyển", count: counts.open },
        { value: "draft", label: "Nháp", count: counts.draft },
        { value: "closed", label: "Đã đóng", count: counts.closed },
      ]}
      bulkActions={
        allowPublish || allowDelete
          ? (ids, clear) => (
              <>
                {allowPublish && (
                  <>
                    <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "open", clear)}>
                      Mở tuyển
                    </Btn>
                    <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "closed", clear)}>
                      Ngừng tuyển
                    </Btn>
                  </>
                )}
                {allowDelete && (
                  <ConfirmButton
                    title={`Xoá ${ids.length} tin tuyển dụng?`}
                    description="Tin bị xoá không khôi phục được. Nếu chỉ muốn ẩn khỏi website, hãy dùng “Ngừng tuyển”."
                    confirmLabel={`Xoá ${ids.length} tin`}
                    onConfirm={async () => {
                      const result = await deleteJobPosts(ids);
                      if (result.error) toast.error(result.error);
                      else {
                        toast.success(`Đã xoá ${ids.length} tin tuyển dụng.`);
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
          title="Chưa có tin tuyển dụng nào"
          description="Thêm vị trí đang cần người — tin sẽ hiện ở mục Tuyển dụng trên website khi bạn mở tuyển."
          actionHref="/admin/tuyen-dung/moi"
          actionLabel="Thêm tin tuyển dụng đầu tiên"
        />
      }
    />
  );
}
