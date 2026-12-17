import { describe, it, expect } from "vitest";
import {
  fieldErrorsOf,
  idListSchema,
  invalidState,
  jobSchema,
  newsSchema,
  productImageError,
  productSchema,
  readFormFields,
  NEWS_FIELDS,
  PRODUCT_FIELDS,
} from "./schemas";

function form(values: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) fd.set(k, v);
  return fd;
}

describe("newsSchema", () => {
  const valid = { title: " Ra mắt sản phẩm mới ", tag: "", cover_image: "", excerpt: "", body: "Nội dung", publish: true };

  it("trims text and turns empty optional fields into null", () => {
    const r = newsSchema.parse(valid);
    expect(r.title).toBe("Ra mắt sản phẩm mới");
    expect(r.tag).toBeNull();
    expect(r.cover_image).toBeNull();
  });

  it("explains each missing required field in Vietnamese", () => {
    const r = newsSchema.safeParse({ ...valid, title: "   ", body: "" });
    expect(r.success).toBe(false);
    if (!r.success) {
      expect(fieldErrorsOf(r.error)).toEqual({
        title: "Vui lòng nhập tiêu đề bài viết.",
        body: "Vui lòng nhập nội dung bài viết.",
      });
    }
  });

  it("only accepts https cover images", () => {
    expect(newsSchema.safeParse({ ...valid, cover_image: "http://x.vn/a.jpg" }).success).toBe(false);
    expect(newsSchema.safeParse({ ...valid, cover_image: "javascript:alert(1)" }).success).toBe(false);
    expect(newsSchema.parse({ ...valid, cover_image: "https://x.vn/a.jpg" }).cover_image).toBe("https://x.vn/a.jpg");
  });

  it("limits the title length", () => {
    const r = newsSchema.safeParse({ ...valid, title: "a".repeat(201) });
    expect(r.success).toBe(false);
    if (!r.success) expect(fieldErrorsOf(r.error).title).toBe("Tiêu đề tối đa 200 ký tự.");
  });
});

describe("jobSchema", () => {
  it("requires a title and a description", () => {
    const r = jobSchema.safeParse({
      title: "",
      department: "",
      location: "",
      employment_type: "",
      salary_note: "",
      description: "",
      requirements: "",
      benefits: "",
      publish: false,
    });
    expect(r.success).toBe(false);
    if (!r.success) expect(Object.keys(fieldErrorsOf(r.error)).sort()).toEqual(["description", "title"]);
  });
});

describe("productSchema", () => {
  const empty = Object.fromEntries(PRODUCT_FIELDS.map((k) => [k, ""]));

  it("needs both names and defaults the brand", () => {
    const missing = productSchema.safeParse(empty);
    expect(missing.success).toBe(false);
    if (!missing.success) expect(Object.keys(fieldErrorsOf(missing.error)).sort()).toEqual(["name_en", "name_vi"]);

    const ok = productSchema.parse({ ...empty, name_vi: "Nước giặt", name_en: "Detergent" });
    expect(ok.brand).toBe("SAIZA");
    expect(ok.features_vi).toBeNull();
    expect(ok.tag_vi).toBe("");
  });
});

describe("productImageError", () => {
  it("requires a picture only when creating", () => {
    expect(productImageError(null, true)).toBe("Vui lòng chọn ảnh sản phẩm.");
    expect(productImageError(null, false)).toBeNull();
  });
  it("rejects other types and files over 5MB", () => {
    expect(productImageError({ size: 10, type: "image/svg+xml" }, true)).toBe("Chỉ nhận ảnh JPEG, PNG hoặc WEBP.");
    expect(productImageError({ size: 6 * 1024 * 1024, type: "image/png" }, true)).toBe("Ảnh tối đa 5MB.");
    expect(productImageError({ size: 1000, type: "image/webp" }, true)).toBeNull();
  });
});

describe("readFormFields / invalidState / idListSchema", () => {
  it("reads named fields, missing ones as empty, and the publish box", () => {
    const r = readFormFields(form({ title: "A", publish: "on" }), NEWS_FIELDS, true);
    expect(r).toEqual({ title: "A", tag: "", cover_image: "", excerpt: "", body: "", publish: true });
  });

  it("summarises several errors in one sentence", () => {
    const r = newsSchema.safeParse({ title: "", tag: "", cover_image: "", excerpt: "", body: "", publish: false });
    if (r.success) throw new Error("expected failure");
    expect(invalidState(r.error).error).toBe("Còn 2 mục cần sửa — xem thông báo dưới từng ô.");
  });

  it("accepts 1–200 ids and nothing else", () => {
    expect(idListSchema.safeParse(["a"]).success).toBe(true);
    expect(idListSchema.safeParse([]).success).toBe(false);
    expect(idListSchema.safeParse(Array.from({ length: 201 }, (_, i) => String(i))).success).toBe(false);
    expect(idListSchema.safeParse([""]).success).toBe(false);
  });
});
