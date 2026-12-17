import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

import { sniffImage } from "./imageSniff";
import {
  isSafeHttpsUrl,
  isValidConfigKey,
  isValidGroupPrefix,
  isValidImageKey,
  isValidImageListKey,
  isValidTextKey,
  textKeysForPrefixCheck,
} from "./contentKeys";

const file = (bytes: number[], type = "image/png") => new File([new Uint8Array(bytes)], "x", { type });

describe("sniffImage", () => {
  it("recognises JPEG, PNG and WEBP by their bytes", async () => {
    expect((await sniffImage(file([0xff, 0xd8, 0xff, 0xe0])))?.ext).toBe("jpg");
    expect((await sniffImage(file([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))?.ext).toBe("png");
    const webp = [..."RIFF"].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 0], [..."WEBP"].map((c) => c.charCodeAt(0)));
    expect((await sniffImage(file(webp)))?.ext).toBe("webp");
  });

  it("rejects HTML or SVG even when the browser calls it an image", async () => {
    const html = [..."<html><script>"].map((c) => c.charCodeAt(0));
    expect(await sniffImage(file(html, "image/png"))).toBeNull();
    const svg = [..."<svg xmlns="].map((c) => c.charCodeAt(0));
    expect(await sniffImage(file(svg, "image/jpeg"))).toBeNull();
  });
});

describe("content keys", () => {
  it("accepts keys from the catalogues and rejects anything else", () => {
    expect(isValidConfigKey("contact.phone")).toBe(true);
    expect(isValidConfigKey("contact.nope")).toBe(false);
    expect(isValidImageKey("logo.dark")).toBe(true);
    expect(isValidImageKey("../../avatars/x")).toBe(false);
    expect(isValidImageListKey("hero")).toBe(true);
    expect(isValidImageListKey("hero/../../x")).toBe(false);
  });

  it("rejects prototype-pollution keys for site text", () => {
    expect(isValidTextKey("__proto__.polluted")).toBe(false);
    expect(isValidTextKey("constructor.prototype.x")).toBe(false);
    const someRealKey = [...textKeysForPrefixCheck()][0];
    expect(isValidTextKey(someRealKey)).toBe(true);
  });

  it("only allows reset prefixes that are real groups, never wildcards", () => {
    const keys = ["contact.phone", "social.zalo_url"];
    expect(isValidGroupPrefix("contact", keys)).toBe(true);
    expect(isValidGroupPrefix("", keys)).toBe(false);
    expect(isValidGroupPrefix("%", keys)).toBe(false);
    expect(isValidGroupPrefix("contact%", keys)).toBe(false);
    expect(isValidGroupPrefix("missing", keys)).toBe(false);
  });

  it("only allows https links", () => {
    expect(isSafeHttpsUrl("https://zalo.me/123")).toBe(true);
    expect(isSafeHttpsUrl("")).toBe(true);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("http://example.com")).toBe(false);
  });
});
