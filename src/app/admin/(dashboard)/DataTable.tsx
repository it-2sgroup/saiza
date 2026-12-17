"use client";

import {
  createColumnHelper,
  rowSelectionFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import {
  listHref,
  rangeLabel,
  totalPages,
  DEFAULT_PAGE_SIZES,
  type ListConfig,
  type ListParams,
  type SortDir,
} from "@/lib/admin/listParams";
import { Btn } from "./controls";

export type AdminColumnMeta = {
  /** Server-side sort key; the header becomes a sort button when set. */
  sortKey?: string;
  /** Direction used on the first click (dates usually newest first). */
  firstDir?: SortDir;
  /** Extra classes for both the header and the cells of this column. */
  className?: string;
  align?: "left" | "right";
};

const features = tableFeatures({
  rowSelectionFeature,
  columnMeta: {} as AdminColumnMeta,
});

export type AdminTableFeatures = typeof features;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- each column keeps its own value type
export type AdminColumn<T extends RowData> = ColumnDef<AdminTableFeatures, T, any>;

export function adminColumnHelper<T extends RowData>() {
  return createColumnHelper<AdminTableFeatures, T>();
}

export type FilterTab = { value: string; label: string; count?: number };

export type DataTableProps<T extends RowData> = {
  rows: T[];
  total: number;
  params: ListParams;
  config: ListConfig;
  columns: AdminColumn<T>[];
  getRowId: (row: T) => string;
  /** Accessible name of the table, e.g. "Danh sách bài viết". */
  label: string;
  searchPlaceholder?: string;
  /** One row of status tabs (e.g. Tất cả / Nháp / Đã xuất bản) on a filter key. */
  filterKey?: string;
  filterTabs?: FilterTab[];
  /** Rendered in the bar that appears once rows are selected. */
  bulkActions?: (selectedIds: string[], clearSelection: () => void) => ReactNode;
  /** Shown when the list is empty without any search or filter. */
  emptyState: ReactNode;
  /** Shown above the table, right of the search box. */
  toolbarExtra?: ReactNode;
};

const SEARCH_DELAY_MS = 350;

/**
 * Server-driven table: the page reads ?page/size/sort/dir/q/filters, fetches
 * exactly one page from Supabase with `.range()` and a row count, and hands
 * that page here. This component only changes the URL (so the server fetches
 * the next page) and keeps row selection for bulk actions — it never holds
 * the whole table in the browser.
 */
export function DataTable<T extends RowData>({
  rows,
  total,
  params,
  config,
  columns,
  getRowId,
  label,
  searchPlaceholder = "Tìm kiếm…",
  filterKey,
  filterTabs,
  bulkActions,
  emptyState,
  toolbarExtra,
}: DataTableProps<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.q);
  const lastPushedQuery = useRef(params.q);
  const selectable = Boolean(bulkActions);

  const navigate = (href: string, replace = false) =>
    startTransition(() => {
      if (replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    });

  // Search as you type, debounced; replace (not push) so typing a word does
  // not fill the back button with one entry per letter.
  useEffect(() => {
    const text = search.trim();
    if (text === lastPushedQuery.current) return;
    const timer = setTimeout(() => {
      lastPushedQuery.current = text;
      startTransition(() => {
        router.replace(listHref(pathname, params, config, { q: text }), { scroll: false });
      });
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search, pathname, params, config, router]);

  const allColumns: AdminColumn<T>[] = selectable
    ? [
        {
          id: "__select",
          meta: { className: "w-[52px]" },
          header: ({ table }) => (
            <input
              type="checkbox"
              className="admin-checkbox"
              aria-label="Chọn tất cả dòng trên trang này"
              checked={table.getIsAllPageRowsSelected()}
              ref={(el) => {
                if (el) el.indeterminate = table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected();
              }}
              onChange={table.getToggleAllPageRowsSelectedHandler()}
            />
          ),
          cell: ({ row }) => (
            <input
              type="checkbox"
              className="admin-checkbox"
              aria-label="Chọn dòng này"
              checked={row.getIsSelected()}
              onChange={row.getToggleSelectedHandler()}
            />
          ),
        } as AdminColumn<T>,
        ...columns,
      ]
    : columns;

  const table = useTable(
    {
      features,
      columns: allColumns,
      data: rows,
      getRowId: (row) => getRowId(row),
      enableRowSelection: selectable,
    },
    (state) => ({ rowSelection: state.rowSelection }),
  );

  // Selection is cleared whenever a different set of rows is shown (another
  // page, search or filter) — but not when the same rows re-render after an
  // optimistic status change, so a bulk action can be followed by another.
  const dataKey = rows.map(getRowId).join(",");
  useEffect(() => {
    table.resetRowSelection(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the row identity matters
  }, [dataKey]);

  const selectedIds = Object.entries(table.state.rowSelection ?? {})
    .filter(([, on]) => on)
    .map(([id]) => id);
  const clearSelection = () => table.resetRowSelection(true);

  const pages = totalPages(total, params.pageSize);
  const filtered = Boolean(params.q) || Object.values(params.filters).some(Boolean);
  const activeFilter = filterKey ? ((params.filters as Record<string, string | undefined>)[filterKey] ?? "") : "";

  const sortBy = (meta: AdminColumnMeta) => {
    if (!meta.sortKey) return;
    const dir: SortDir =
      params.sort === meta.sortKey ? (params.dir === "asc" ? "desc" : "asc") : (meta.firstDir ?? "asc");
    navigate(listHref(pathname, params, config, { sort: meta.sortKey, dir }));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar: search + status tabs */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-[360px]">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="h-11 w-full rounded-lg border border-line bg-card pr-3 pl-10 text-sm text-ink outline-none placeholder:text-ink-2/60 focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
          />
        </div>
        {filterKey && filterTabs && (
          <div role="tablist" aria-label="Lọc theo trạng thái" className="flex flex-wrap gap-1 rounded-lg bg-[rgba(22,33,62,0.05)] p-1">
            {filterTabs.map((tab) => {
              const active = activeFilter === tab.value;
              return (
                <button
                  key={tab.value || "all"}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => navigate(listHref(pathname, params, config, { filters: { [filterKey]: tab.value || null } }))}
                  className={`h-9 cursor-pointer rounded-md px-3 text-[13.5px] font-medium transition-colors ${
                    active ? "bg-card text-ink shadow-[0_1px_2px_rgba(22,33,62,0.12)]" : "text-ink-2 hover:text-ink"
                  }`}
                >
                  {tab.label}
                  {tab.count !== undefined && <span className="ml-1.5 text-xs text-ink-2 tabular-nums">{tab.count}</span>}
                </button>
              );
            })}
          </div>
        )}
        {toolbarExtra && <div className="ml-auto flex items-center gap-2">{toolbarExtra}</div>}
      </div>

      {/* Bulk actions */}
      {selectable && selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-wash px-3 py-2" role="region" aria-label="Thao tác hàng loạt">
          <span className="text-sm font-semibold text-accent">Đã chọn {selectedIds.length}</span>
          <span aria-hidden className="mx-1 h-5 w-px bg-accent/20" />
          {bulkActions?.(selectedIds, clearSelection)}
          <Btn variant="ghost" size="sm" className="ml-auto" onClick={clearSelection}>
            Bỏ chọn
          </Btn>
        </div>
      )}

      {total === 0 && !filtered ? (
        emptyState
      ) : (
        <div className={`overflow-hidden rounded-xl border border-line bg-card shadow-[var(--admin-shadow-card)] transition-opacity ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
              <p className="text-[15px] font-semibold text-ink">Không tìm thấy kết quả phù hợp</p>
              <p className="text-sm text-ink-2">Thử từ khoá khác hoặc bỏ bộ lọc đang chọn.</p>
              <Btn
                onClick={() => {
                  setSearch("");
                  lastPushedQuery.current = "";
                  navigate(pathname);
                }}
              >
                Xoá tìm kiếm và bộ lọc
              </Btn>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="admin-table" aria-label={label}>
                <thead>
                  {table.getHeaderGroups().map((group) => (
                    <tr key={group.id}>
                      {group.headers.map((header) => {
                        const meta = (header.column.columnDef.meta ?? {}) as AdminColumnMeta;
                        const sorted = meta.sortKey && params.sort === meta.sortKey ? params.dir : null;
                        return (
                          <th
                            key={header.id}
                            scope="col"
                            className={`${meta.className ?? ""} ${meta.align === "right" ? "text-right" : ""}`}
                            aria-sort={sorted ? (sorted === "asc" ? "ascending" : "descending") : undefined}
                          >
                            {header.isPlaceholder ? null : meta.sortKey ? (
                              <button
                                type="button"
                                onClick={() => sortBy(meta)}
                                className="-mx-1.5 inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-1.5 hover:bg-[rgba(22,33,62,0.06)] hover:text-ink"
                              >
                                <table.FlexRender header={header} />
                                <span aria-hidden className={sorted ? "text-accent" : "text-ink-2/40"}>
                                  {sorted === "asc" ? "↑" : sorted === "desc" ? "↓" : "↕"}
                                </span>
                              </button>
                            ) : (
                              <table.FlexRender header={header} />
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {table.getRowModel().rows.map((row) => (
                    <tr key={row.id} data-selected={row.getIsSelected() || undefined}>
                      {row.getAllCells().map((cell) => {
                        const meta = (cell.column.columnDef.meta ?? {}) as AdminColumnMeta;
                        return (
                          <td key={cell.id} className={`${meta.className ?? ""} ${meta.align === "right" ? "text-right" : ""}`}>
                            <table.FlexRender cell={cell} />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Footer: counts, page size, paging */}
      {total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-[13.5px] text-ink-2">
          <span aria-live="polite">{rangeLabel(params.page, params.pageSize, total)}</span>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2">
              Mỗi trang
              <select
                value={params.pageSize}
                onChange={(e) => navigate(listHref(pathname, params, config, { pageSize: Number(e.target.value) }))}
                className="h-9 cursor-pointer rounded-md border border-line bg-card px-2 text-ink"
              >
                {(config.pageSizes ?? DEFAULT_PAGE_SIZES).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex items-center gap-1.5">
              <Btn
                size="sm"
                disabled={params.page <= 1 || pending}
                onClick={() => navigate(listHref(pathname, params, config, { page: params.page - 1 }))}
              >
                ← Trước
              </Btn>
              <span className="px-1 tabular-nums">
                Trang {params.page}/{pages}
              </span>
              <Btn
                size="sm"
                disabled={params.page >= pages || pending}
                onClick={() => navigate(listHref(pathname, params, config, { page: params.page + 1 }))}
              >
                Sau →
              </Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
