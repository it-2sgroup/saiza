import { describe, it, expect } from "vitest";
import { likePattern, orIlike } from "./searchText";

describe("likePattern", () => {
  it("wraps the text and escapes LIKE wildcards", () => {
    expect(likePattern("  áo  ")).toBe("%áo%");
    expect(likePattern("50%_off")).toBe("%50\\%\\_off%");
    expect(likePattern("a\\b")).toBe("%a\\\\b%");
  });
  it("returns null for empty input and caps the length", () => {
    expect(likePattern("   ")).toBeNull();
    expect(likePattern("x".repeat(200))).toHaveLength(82);
  });
});

describe("orIlike", () => {
  it("quotes the value so commas and parentheses cannot break the filter", () => {
    expect(orIlike(["name", "email"], "%a,b)%")).toBe('name.ilike."%a,b)%",email.ilike."%a,b)%"');
  });
  it("escapes quotes and backslashes inside the quoted value", () => {
    expect(orIlike(["name"], '%say "hi"\\%')).toBe('name.ilike."%say \\"hi\\"\\\\%"');
  });
});
