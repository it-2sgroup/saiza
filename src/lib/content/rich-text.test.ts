import { describe, expect, it } from "vitest";
import { parseInline, parseRichText, richTextToPlain, safeHref } from "./rich-text";

describe("parseRichText", () => {
  it("keeps old plain-text posts: blank lines split paragraphs, single newlines stay breaks", () => {
    const blocks = parseRichText("Dòng một\nDòng hai\n\nĐoạn mới");
    expect(blocks).toEqual([
      {
        type: "paragraph",
        children: [{ type: "text", text: "Dòng một" }, { type: "break" }, { type: "text", text: "Dòng hai" }],
      },
      { type: "paragraph", children: [{ type: "text", text: "Đoạn mới" }] },
    ]);
  });

  it("parses headings, lists and quotes", () => {
    const blocks = parseRichText("## Cách dùng\n- Xịt\n- Lau\n\n1. Một\n2. Hai\n> Ghi chú\n# Lớn\n### Nhỏ");
    expect(blocks.map((b) => b.type)).toEqual(["heading", "list", "list", "quote", "heading", "heading"]);
    expect(blocks[0]).toMatchObject({ level: 2 });
    expect(blocks[1]).toMatchObject({ ordered: false, items: [[{ text: "Xịt" }], [{ text: "Lau" }]] });
    expect(blocks[2]).toMatchObject({ ordered: true, start: 1 });
    expect(blocks[4]).toMatchObject({ level: 2 });
    expect(blocks[5]).toMatchObject({ level: 3 });
  });

  it("handles Windows line endings and empty input", () => {
    expect(parseRichText("a\r\n\r\nb")).toHaveLength(2);
    expect(parseRichText("")).toEqual([]);
    expect(parseRichText(null)).toEqual([]);
  });
});

describe("parseInline", () => {
  it("parses bold, italic and links", () => {
    expect(parseInline("**Sạch** và *nhanh* [xem](/san-pham)")).toEqual([
      { type: "strong", children: [{ type: "text", text: "Sạch" }] },
      { type: "text", text: " và " },
      { type: "em", children: [{ type: "text", text: "nhanh" }] },
      { type: "text", text: " " },
      { type: "link", href: "/san-pham", external: false, children: [{ type: "text", text: "xem" }] },
    ]);
  });

  it("auto-links bare URLs without the trailing punctuation", () => {
    const out = parseInline("Xem tại https://shopee.vn/saiza.");
    expect(out[1]).toMatchObject({ type: "link", href: "https://shopee.vn/saiza", external: true });
    expect(out[2]).toEqual({ type: "text", text: "." });
  });

  it("never produces a dangerous link", () => {
    const out = parseInline("[bấm](javascript:alert(1)) [x](data:text/html,hi) [y](//evil.com)");
    expect(out.some((n) => n.type === "link")).toBe(false);
  });

  it("leaves unmatched markers as text", () => {
    expect(parseInline("2 * 3 = 6 và **chưa đóng")).toEqual([{ type: "text", text: "2 * 3 = 6 và **chưa đóng" }]);
  });
});

describe("safeHref / richTextToPlain", () => {
  it("allows only web, mail, phone and site links", () => {
    expect(safeHref("tel:0946010818")).toBe("tel:0946010818");
    expect(safeHref("mailto:a@b.vn")).toBe("mailto:a@b.vn");
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("/lien-he")).toBe("/lien-he");
  });

  it("flattens to plain text", () => {
    expect(richTextToPlain("## Tiêu đề\n**Đậm** [link](/a)\n- một")).toBe("Tiêu đề Đậm link một");
  });
});
