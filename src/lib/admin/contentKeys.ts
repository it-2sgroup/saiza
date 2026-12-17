import "server-only";
import { flattenDictionary } from "@/lib/content/site-text";
import { SITE_CONFIG_CATALOG } from "@/lib/content/site-config";
import { SITE_IMAGE_CATALOG } from "@/lib/content/site-images";

// Every key the admin forms send back comes from the browser, so the server
// must re-check it against the catalogue the forms were built from. Without
// this an override row with an unknown key (or `__proto__.x`) reaches
// getDictionary() on every public request: an unknown path throws and takes
// the whole site down with a 500, and `__proto__` writes onto
// Object.prototype inside the server process. For images the key also
// becomes a Storage path, so an unchecked key could overwrite any file.

let textKeys: Set<string> | null = null;

export function isValidTextKey(key: string): boolean {
  textKeys ??= new Set(flattenDictionary().map((f) => f.key));
  return textKeys.has(key);
}

const CONFIG_KEYS = new Set(SITE_CONFIG_CATALOG.map((f) => f.key));

export function isValidConfigKey(key: string): boolean {
  return CONFIG_KEYS.has(key);
}

const IMAGE_KEYS = new Set(SITE_IMAGE_CATALOG.map((f) => f.key));

export function isValidImageKey(key: string): boolean {
  return IMAGE_KEYS.has(key);
}

export const IMAGE_LIST_KEYS = ["hero", "kol", "gallery"] as const;
export type ImageListKey = (typeof IMAGE_LIST_KEYS)[number];

export function isValidImageListKey(key: string): key is ImageListKey {
  return (IMAGE_LIST_KEYS as readonly string[]).includes(key);
}

// A reset deletes `${prefix}.%` — the prefix must be a real group, never an
// empty string or a LIKE wildcard that would match every row.
export function isValidGroupPrefix(prefix: string, keys: Iterable<string>): boolean {
  if (!/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)*$/.test(prefix)) return false;
  for (const key of keys) if (key.startsWith(`${prefix}.`)) return true;
  return false;
}

export function textKeysForPrefixCheck(): Iterable<string> {
  textKeys ??= new Set(flattenDictionary().map((f) => f.key));
  return textKeys;
}

export function configKeysForPrefixCheck(): Iterable<string> {
  return CONFIG_KEYS;
}

// Links and map embeds are rendered as href / iframe src on the public site:
// only absolute https URLs are accepted for those keys.
export function isUrlConfigKey(key: string): boolean {
  return key.endsWith("_url") || key.endsWith("_src");
}

export function isSafeHttpsUrl(value: string): boolean {
  if (!value) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
