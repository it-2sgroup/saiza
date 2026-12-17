import type { Locale } from "./types";

// The visitor's language lives in a cookie (not in the URL: printed QR codes
// point at the existing Vietnamese paths, and whether an indexable English
// site is wanted is still undecided). The server reads it, so the first
// paint is already in the right language and <html lang> is correct.
export const LOCALE_COOKIE = "lang";
export const DEFAULT_LOCALE: Locale = "vi";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return value === "vi" || value === "en";
}
