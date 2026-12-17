// Client-safe: parsing and building the URL state of the admin data tables.
// The URL is the single source of truth for page, page size, sort, search and
// filters, so a list can be bookmarked, shared, refreshed or opened with the
// browser's back button and always shows the same rows.

export type SortDir = "asc" | "desc";

export type ListConfig<S extends string = string, F extends string = string> = {
  /** Columns the server is allowed to sort by (anything else is ignored). */
  sortable: readonly S[];
  defaultSort: S;
  defaultDir: SortDir;
  pageSizes?: readonly number[];
  defaultPageSize?: number;
  /** Allowed values per filter key; unknown values are dropped. */
  filters?: { readonly [K in F]: readonly string[] };
};

export type ListParams<S extends string = string, F extends string = string> = {
  page: number;
  pageSize: number;
  sort: S;
  dir: SortDir;
  q: string;
  filters: Partial<Record<F, string>>;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

export const DEFAULT_PAGE_SIZES = [20, 50, 100] as const;
const MAX_QUERY_LENGTH = 80;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function pageSizesOf(config: ListConfig): readonly number[] {
  return config.pageSizes ?? DEFAULT_PAGE_SIZES;
}

function defaultPageSizeOf(config: ListConfig): number {
  return config.defaultPageSize ?? pageSizesOf(config)[0];
}

/** Reads untrusted search params into a fully-valid ListParams. */
export function parseListParams<S extends string, F extends string>(
  raw: RawSearchParams,
  config: ListConfig<S, F>,
): ListParams<S, F> {
  const pageNum = Number.parseInt(first(raw.page), 10);
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? Math.min(pageNum, 100_000) : 1;

  const sizeNum = Number.parseInt(first(raw.size), 10);
  const pageSize = pageSizesOf(config).includes(sizeNum) ? sizeNum : defaultPageSizeOf(config);

  const sortRaw = first(raw.sort);
  const sort = (config.sortable as readonly string[]).includes(sortRaw) ? (sortRaw as S) : config.defaultSort;

  const dirRaw = first(raw.dir);
  const dir: SortDir = dirRaw === "asc" || dirRaw === "desc" ? dirRaw : sort === config.defaultSort ? config.defaultDir : "asc";

  const q = first(raw.q).trim().slice(0, MAX_QUERY_LENGTH);

  const filters: Partial<Record<F, string>> = {};
  if (config.filters) {
    for (const key of Object.keys(config.filters) as F[]) {
      const value = first(raw[key]);
      if (value && config.filters[key].includes(value)) filters[key] = value;
    }
  }

  return { page, pageSize, sort, dir, q, filters };
}

/** Inclusive row range for Supabase's `.range(from, to)`. */
export function listRange(params: Pick<ListParams, "page" | "pageSize">): { from: number; to: number } {
  const from = (params.page - 1) * params.pageSize;
  return { from, to: from + params.pageSize - 1 };
}

export function totalPages(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(Math.max(total, 0) / pageSize));
}

export type ListOverrides<S extends string, F extends string> = Partial<
  Omit<ListParams<S, F>, "filters"> & { filters: Partial<Record<F, string | null>> }
>;

/**
 * Builds the URL for a list with some values changed. Default values are
 * left out so links stay short ("/admin/tin-tuc" rather than
 * "/admin/tin-tuc?page=1&size=20&sort=updated_at&dir=desc"). Changing
 * search, a filter, the sort or the page size goes back to page 1, because
 * page 7 of the old result rarely exists in the new one.
 */
export function listHref<S extends string, F extends string>(
  pathname: string,
  current: ListParams<S, F>,
  config: ListConfig<S, F>,
  overrides: ListOverrides<S, F> = {},
): string {
  const next = { ...current, ...overrides, filters: { ...current.filters } } as ListParams<S, F>;
  if (overrides.filters) {
    for (const [key, value] of Object.entries(overrides.filters) as [F, string | null | undefined][]) {
      if (value) next.filters[key] = value;
      else delete next.filters[key];
    }
  }

  const resetsPage =
    overrides.q !== undefined ||
    overrides.filters !== undefined ||
    overrides.sort !== undefined ||
    overrides.dir !== undefined ||
    overrides.pageSize !== undefined;
  if (resetsPage && overrides.page === undefined) next.page = 1;

  const params = new URLSearchParams();
  if (next.q) params.set("q", next.q);
  for (const [key, value] of Object.entries(next.filters) as [string, string | undefined][]) {
    if (value) params.set(key, value);
  }
  const defaultDir = next.sort === config.defaultSort ? config.defaultDir : "asc";
  if (next.sort !== config.defaultSort) params.set("sort", next.sort);
  if (next.dir !== defaultDir) params.set("dir", next.dir);
  if (next.pageSize !== defaultPageSizeOf(config)) params.set("size", String(next.pageSize));
  if (next.page > 1) params.set("page", String(next.page));

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

/** "Hiển thị 21–40 trên 135" — the numbers under every table. */
export function rangeLabel(page: number, pageSize: number, total: number): string {
  if (total <= 0) return "Không có kết quả";
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return `Hiển thị ${from.toLocaleString("vi-VN")}–${to.toLocaleString("vi-VN")} trên ${total.toLocaleString("vi-VN")}`;
}
