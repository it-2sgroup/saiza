// Client-safe helpers for turning what someone typed into a safe PostgREST
// filter value.

/** Longest search text sent to the database; anything after is ignored. */
export const MAX_SEARCH_LENGTH = 80;

/**
 * Escapes the LIKE wildcards (% and _) and the escape character itself, so a
 * search for "50%" looks for the text "50%" instead of "50 followed by
 * anything". Also trims and caps the length.
 */
export function likePattern(raw: string): string | null {
  const text = raw.trim().slice(0, MAX_SEARCH_LENGTH);
  if (!text) return null;
  return `%${text.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

/**
 * A PostgREST `or=(…)` filter matching `pattern` (from likePattern) in any of
 * `columns`. The value is double-quoted so commas, dots or parentheses typed
 * by the user cannot break out of the filter; inside the quotes PostgREST
 * reads \\ as \ and \" as ".
 */
export function orIlike(columns: readonly string[], pattern: string): string {
  const quoted = `"${pattern.replace(/[\\"]/g, (c) => `\\${c}`)}"`;
  return columns.map((c) => `${c}.ilike.${quoted}`).join(",");
}
