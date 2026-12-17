import Link from "next/link";
import { Fragment } from "react";
import { parseRichText, type Inline } from "@/lib/content/rich-text";

function renderInline(nodes: Inline[], keyPrefix: string): React.ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    switch (node.type) {
      case "text":
        return <Fragment key={key}>{node.text}</Fragment>;
      case "break":
        return <br key={key} />;
      case "strong":
        return (
          <strong key={key} className="font-semibold text-ink">
            {renderInline(node.children, key)}
          </strong>
        );
      case "em":
        return <em key={key}>{renderInline(node.children, key)}</em>;
      case "link": {
        const className =
          "font-medium text-accent underline decoration-accent/40 underline-offset-4 transition-colors hover:decoration-accent";
        if (!node.external) {
          return (
            <Link key={key} href={node.href} className={className}>
              {renderInline(node.children, key)}
            </Link>
          );
        }
        return (
          <a key={key} href={node.href} target="_blank" rel="noopener noreferrer nofollow" className={className}>
            {renderInline(node.children, key)}
          </a>
        );
      }
    }
  });
}

/** Renders a news body (see lib/content/rich-text.ts) as React elements — no HTML injection. */
export function RichText({ source }: { source: string }) {
  const blocks = parseRichText(source);
  return (
    <div className="flex flex-col gap-5 text-[1.0625rem] leading-[1.85] text-ink-2">
      {blocks.map((block, i) => {
        const key = `b${i}`;
        switch (block.type) {
          case "heading":
            return block.level === 2 ? (
              <h2 key={key} className="mt-4 font-display text-h3 font-semibold text-ink">
                {renderInline(block.children, key)}
              </h2>
            ) : (
              <h3 key={key} className="mt-2 text-lg font-semibold text-ink">
                {renderInline(block.children, key)}
              </h3>
            );
          case "paragraph":
            return <p key={key}>{renderInline(block.children, key)}</p>;
          case "quote":
            return (
              <blockquote key={key} className="border-l-4 border-accent/40 pl-5 text-ink italic">
                {renderInline(block.children, key)}
              </blockquote>
            );
          case "list": {
            const items = block.items.map((item, j) => (
              <li key={`${key}-${j}`} className="pl-1.5">
                {renderInline(item, `${key}-${j}`)}
              </li>
            ));
            return block.ordered ? (
              <ol key={key} start={block.start} className="flex list-decimal flex-col gap-2 pl-6 marker:text-accent">
                {items}
              </ol>
            ) : (
              <ul key={key} className="flex list-disc flex-col gap-2 pl-6 marker:text-accent">
                {items}
              </ul>
            );
          }
        }
      })}
    </div>
  );
}
