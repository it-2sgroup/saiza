"use client";

import type { ListConfig, ListParams } from "@/lib/admin/listParams";
import type { ContactStatus } from "@/lib/admin/types";
import { DataTable, adminColumnHelper, type AdminColumn } from "../DataTable";
import { EmptyState } from "../EmptyState";
import { Btn } from "../controls";
import { useUndoableStatus } from "../useUndoableStatus";
import { setSubmissionStatus } from "./actions";

export type ContactRow = {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  region: string | null;
  message: string | null;
  status: ContactStatus;
  created_at: string;
};

const STATUS_LABEL: Record<ContactStatus, string> = { new: "Mới", contacted: "Đã liên hệ", archived: "Lưu trữ" };
const STATUS_TONE: Record<ContactStatus, string> = {
  new: "border-accent/40 bg-wash text-accent",
  contacted: "border-emerald-200 bg-emerald-50 text-emerald-700",
  archived: "border-line bg-paper text-ink-2",
};
const col = adminColumnHelper<ContactRow>();

export function ContactsTable({
  rows,
  total,
  params,
  config,
  counts,
}: {
  rows: ContactRow[];
  total: number;
  params: ListParams;
  config: ListConfig;
  counts: { all: number; new: number; contacted: number; archived: number };
}) {
  const { rows: shown, changeStatus, pending } = useUndoableStatus(rows, setSubmissionStatus, (s) => STATUS_LABEL[s]);

  const columns: AdminColumn<ContactRow>[] = [
    col.accessor("name", {
      header: "Người liên hệ",
      meta: { sortKey: "name", className: "w-[260px]" },
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div className="flex flex-col gap-0.5">
            <span className={`font-medium text-ink ${c.status === "new" ? "font-semibold" : ""}`}>{c.name}</span>
            {c.phone && (
              <a href={`tel:${c.phone}`} className="text-[13px] text-accent hover:underline">
                {c.phone}
              </a>
            )}
            {c.email && (
              <a href={`mailto:${c.email}`} className="truncate text-[13px] text-ink-2 hover:text-accent hover:underline">
                {c.email}
              </a>
            )}
            {c.region && <span className="text-xs text-ink-2">{c.region}</span>}
          </div>
        );
      },
    }),
    col.accessor("message", {
      header: "Nội dung",
      cell: ({ getValue }) => {
        const message = getValue();
        return message ? (
          <p className="line-clamp-3 min-w-[240px] text-[13.5px] leading-[1.55] text-ink-2" title={message}>
            {message}
          </p>
        ) : (
          <span className="text-ink-2/60">—</span>
        );
      },
    }),
    col.accessor("created_at", {
      header: "Ngày gửi",
      meta: { sortKey: "created_at", firstDir: "desc", className: "w-[150px] whitespace-nowrap text-[13px] text-ink-2" },
      cell: ({ getValue }) =>
        new Date(getValue()).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    }),
    col.accessor("status", {
      header: "Trạng thái",
      meta: { sortKey: "status", className: "w-[160px]" },
      cell: ({ row }) => {
        const c = row.original;
        return (
          <select
            aria-label={`Trạng thái của ${c.name}`}
            value={c.status}
            disabled={pending}
            onChange={(e) => changeStatus([c.id], e.target.value as ContactStatus)}
            className={`h-9 cursor-pointer rounded-full border px-3 text-[13px] font-semibold outline-none ${STATUS_TONE[c.status]}`}
          >
            {(Object.keys(STATUS_LABEL) as ContactStatus[]).map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        );
      },
    }),
  ];

  return (
    <DataTable
      label="Danh sách yêu cầu liên hệ"
      rows={shown}
      total={total}
      params={params}
      config={config}
      columns={columns}
      getRowId={(r) => r.id}
      searchPlaceholder="Tìm theo tên, số điện thoại, email…"
      filterKey="status"
      filterTabs={[
        { value: "", label: "Tất cả", count: counts.all },
        { value: "new", label: "Mới", count: counts.new },
        { value: "contacted", label: "Đã liên hệ", count: counts.contacted },
        { value: "archived", label: "Lưu trữ", count: counts.archived },
      ]}
      bulkActions={(ids, clear) => (
        <>
          <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "contacted", clear)}>
            Đánh dấu đã liên hệ
          </Btn>
          <Btn size="sm" disabled={pending} onClick={() => changeStatus(ids, "archived", clear)}>
            Lưu trữ
          </Btn>
          <Btn size="sm" variant="ghost" disabled={pending} onClick={() => changeStatus(ids, "new", clear)}>
            Đánh dấu là mới
          </Btn>
        </>
      )}
      emptyState={
        <EmptyState
          title="Chưa có yêu cầu liên hệ nào"
          description="Khi khách gửi form Liên hệ trên website, yêu cầu sẽ hiện ở đây."
          actionHref="/lien-he"
          actionLabel="Xem form Liên hệ trên website"
        />
      }
    />
  );
}
