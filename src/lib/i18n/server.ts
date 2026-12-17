import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { getDictionary } from "@/lib/content/site-text";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "./config";
import type { Dictionary, Locale } from "./types";

export const getLocale = cache(async (): Promise<Locale> => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
});

/** Active locale + its dictionary (with admin overrides) for Server Components. */
export const getI18n = cache(async (): Promise<{ locale: Locale; t: Dictionary }> => {
  const locale = await getLocale();
  return { locale, t: await getDictionary(locale) };
});
