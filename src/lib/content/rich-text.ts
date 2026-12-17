// A deliberately tiny Markdown-like format for news bodies, parsed into plain
// data that a Server Component turns into React elements — never into an
// HTML string, so nothing staff type can inject markup or scripts.
//
// Supported (everything else stays literal text):
//   blank line          → new paragraph; a single line break stays a break
//                         (old plain-text posts look exactly as before)
//   ## Heading / ### Sub-heading   (# is treated as ##: the page owns the h1)
//   - item / * item / • item        bullet list
//   1. item / 1) item               numbered list
//   > text                          quote
//   **bold**, *italic*, [text](https://…), bare https://… links

export type Inline =
  | { type: "text"; text: string }
  | { type: "break" }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "link"; href: string; external: boolean; children: Inline[] };

export type Block =
  | { type: "heading"; level: 2 | 3; children: Inline[] }
  | { type: "paragraph"; children: Inline[] }
  | { type: "quote"; children: Inline[] }
  | { type: "list"; ordered: boolean; start: number; items: Inline[][] };

/** Only web, mail and phone links, or paths on this site. Anything else (javascript:, data:, //host) is refused. */
export function safeHref(raw: string): string | null {
  const href = raw.trim();
  if (href.startsWith("/") && !href.startsWith("//")) return href;
  if (href.startsWith("#")) return href;
  try {
    const url = new URL(href);
    if (["http:", "https:", "mailto:", "tel:"].includes(url.protocol)) return url.toString();
  } catch {
    // not a URL
  }
  return null;
}

const LINK_RE = /^\[([^\]\n]+)\]\(([^)\s]+)\)/;
const BARE_URL_RE = /^https?:\/\/[^\s<>()]+/;
const EM_RE = /^\*([^*\s][^*\n]*?)\*(?!\*)/;

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  let buf = "";
  const flush = () => {
    if (buf) out.push({ type: "text", text: buf });
    buf = "";
  };

  let i = 0;
  while (i < src.length) {
    const rest = src.slice(i);
    const prev = i === 0 ? " " : src[i - 1];

    if (rest.startsWith("**")) {
      const end = src.indexOf("**", i + 2);
      if (end > i + 2) {
        flush();
        out.push({ type: "strong", children: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }

    if (rest[0] === "*" && !/[\p{L}\p{N}]/u.test(prev)) {
      const m = EM_RE.exec(rest);
      if (m) {
        flush();
        out.push({ type: "em", children: parseInline(m[1]) });
        i += m[0].length;
        continue;
      }
    }

    if (rest[0] === "[") {
      const m = LINK_RE.exec(rest);
      if (m) {
        flush();
        const href = safeHref(m[2]);
        if (href) out.push({ type: "link", href, external: !href.startsWith("/") && !href.startsWith("#"), children: parseInline(m[1]) });
        else out.push({ type: "text", text: m[1] });
        i += m[0].length;
        continue;
      }
    }

    if ((rest.startsWith("https://") || rest.startsWith("http://")) && /[\s(]/.test(prev)) {
      const m = BARE_URL_RE.exec(rest);
      const url = m?.[0].replace(/[.,;:!?'"]+$/, "");
      const href = url ? safeHref(url) : null;
      if (url && href) {
        flush();
        out.push({ type: "link", href, external: true, children: [{ type: "text", text: url }] });
        i += url.length;
        continue;
      }
    }

    buf += src[i];
    i++;
  }
  flush();
  return out;
}

function joinLines(lines: string[]): Inline[] {
  const out: Inline[] = [];
  lines.forEach((line, idx) => {
    if (idx > 0) out.push({ type: "break" });
    out.push(...parseInline(line));
  });
  return out;
}

export function parseRichText(source: string | null | undefined): Block[] {
  const blocks: Block[] = [];
  const lines = (source ?? "").replace(/\r\n?/g, "\n").split("\n");

  let para: string[] = [];
  let quote: string[] = [];
  let list: { ordered: boolean; start: number; items: string[] } | null = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: "paragraph", children: joinLines(para) });
    para = [];
  };
  const flushQuote = () => {
    if (quote.length) blocks.push({ type: "quote", children: joinLines(quote) });
    quote = [];
  };
  const flushList = () => {
    if (list) blocks.push({ type: "list", ordered: list.ordered, start: list.start, items: list.items.map(parseInline) });
    list = null;
  };
  const flushAll = () => {
    flushPara();
    flushQuote();
    flushList();
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flushAll();
      continue;
    }

    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    if (heading) {
      flushAll();
      blocks.push({ type: "heading", level: heading[1].length === 3 ? 3 : 2, children: parseInline(heading[2]) });
      continue;
    }

    const bullet = /^[-*•+]\s+(.+)$/.exec(line);
    const numbered = /^(\d{1,4})[.)]\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      const ordered = !bullet;
      const text = bullet ? bullet[1] : numbered![2];
      flushPara();
      flushQuote();
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, start: numbered ? Number(numbered[1]) : 1, items: [] };
      }
      list.items.push(text);
      continue;
    }

    const quoted = /^>\s?(.*)$/.exec(line);
    if (quoted) {
      flushPara();
      flushList();
      quote.push(quoted[1]);
      continue;
    }

    flushQuote();
    flushList();
    para.push(line);
  }
  flushAll();
  return blocks;
}

/** Text only, for descriptions and JSON-LD. */
export function richTextToPlain(source: string | null | undefined): string {
  const walk = (nodes: Inline[]): string =>
    nodes.map((n) => (n.type === "text" ? n.text : n.type === "break" ? " " : "children" in n ? walk(n.children) : "")).join("");
  return parseRichText(source)
    .map((b) => (b.type === "list" ? b.items.map(walk).join(" ") : walk(b.children)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
