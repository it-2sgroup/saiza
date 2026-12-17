import { describe, it, expect } from "vitest";
import { listHref, listRange, parseListParams, rangeLabel, totalPages, type ListConfig } from "./listParams";

const CONFIG: ListConfig<"updated_at" | "title", "status"> = {
  sortable: ["updated_at", "title"],
  defaultSort: "updated_at",
  defaultDir: "desc",
  filters: { status: ["draft", "published"] },
};

describe("parseListParams", () => {
  it("uses the defaults for an empty URL", () => {
    expect(parseListParams({}, CONFIG)).toEqual({
      page: 1,
      pageSize: 20,
      sort: "updated_at",
      dir: "desc",
      q: "",
      filters: {},
    });
  });

  it("reads valid values", () => {
    const p = parseListParams({ page: "3", size: "50", sort: "title", dir: "asc", q: "  tết  ", status: "draft" }, CONFIG);
    expect(p).toEqual({ page: 3, pageSize: 50, sort: "title", dir: "asc", q: "tết", filters: { status: "draft" } });
  });

  it("drops anything not allowed instead of passing it to the database", () => {
    const p = parseListParams(
      { page: "-4", size: "999999", sort: "password; drop table", dir: "sideways", status: "deleted" },
      CONFIG,
    );
    expect(p.page).toBe(1);
    expect(p.pageSize).toBe(20);
    expect(p.sort).toBe("updated_at");
    expect(p.dir).toBe("desc");
    expect(p.filters).toEqual({});
  });

  it("takes the first value of a repeated parameter and caps the search length", () => {
    const p = parseListParams({ page: ["2", "9"], q: "x".repeat(500) }, CONFIG);
    expect(p.page).toBe(2);
    expect(p.q).toHaveLength(80);
  });

  it("defaults the direction to ascending for a non-default sort", () => {
    expect(parseListParams({ sort: "title" }, CONFIG).dir).toBe("asc");
  });
});

describe("listRange / totalPages / rangeLabel", () => {
  it("maps a page to Supabase's inclusive range", () => {
    expect(listRange({ page: 1, pageSize: 20 })).toEqual({ from: 0, to: 19 });
    expect(listRange({ page: 3, pageSize: 50 })).toEqual({ from: 100, to: 149 });
  });

  it("never reports zero pages", () => {
    expect(totalPages(0, 20)).toBe(1);
    expect(totalPages(41, 20)).toBe(3);
  });

  it("describes the visible rows in Vietnamese", () => {
    expect(rangeLabel(2, 20, 45)).toBe("Hiển thị 21–40 trên 45");
    expect(rangeLabel(3, 20, 45)).toBe("Hiển thị 41–45 trên 45");
    expect(rangeLabel(1, 20, 0)).toBe("Không có kết quả");
  });
});

describe("listHref", () => {
  const base = parseListParams({ page: "4", status: "draft", q: "abc" }, CONFIG);

  it("leaves defaults out of the URL", () => {
    expect(listHref("/admin/tin-tuc", parseListParams({}, CONFIG), CONFIG)).toBe("/admin/tin-tuc");
  });

  it("keeps the current state when only the page changes", () => {
    expect(listHref("/admin/tin-tuc", base, CONFIG, { page: 5 })).toBe("/admin/tin-tuc?q=abc&status=draft&page=5");
  });

  it("goes back to page 1 when the search, a filter, the sort or the page size changes", () => {
    expect(listHref("/x", base, CONFIG, { q: "mới" })).toBe("/x?q=m%E1%BB%9Bi&status=draft");
    expect(listHref("/x", base, CONFIG, { filters: { status: "published" } })).toBe("/x?q=abc&status=published");
    expect(listHref("/x", base, CONFIG, { sort: "title", dir: "asc" })).toBe("/x?q=abc&status=draft&sort=title");
    expect(listHref("/x", base, CONFIG, { pageSize: 50 })).toBe("/x?q=abc&status=draft&size=50");
  });

  it("removes a filter set to null", () => {
    expect(listHref("/x", base, CONFIG, { filters: { status: null } })).toBe("/x?q=abc");
  });

  it("round-trips through parseListParams", () => {
    const href = listHref("/x", base, CONFIG, { sort: "title", dir: "desc", page: 2 });
    const parsed = parseListParams(Object.fromEntries(new URL(href, "http://h").searchParams), CONFIG);
    expect(parsed).toEqual({ ...base, sort: "title", dir: "desc", page: 2 });
  });
});
