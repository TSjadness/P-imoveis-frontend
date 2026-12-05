import Link from "next/link";
import type { ReactNode } from "react";

import { slugify } from "@/lib/utils";

/*
 * Markdown mínimo e seguro para textos editáveis no admin (ex.: política de privacidade).
 * Suporta: "## título", "### subtítulo", listas com "- ", parágrafos, **negrito** e [link](url).
 * Gera elementos React (nunca HTML cru), então o conteúdo não injeta scripts.
 */

type Block =
  | { kind: "h2" | "h3"; text: string; id: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] };

export function parseMarkdown(source: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: string[] | null = null;

  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "p", text: paragraph.join(" ") });
    if (list) blocks.push({ kind: "ul", items: list });
    paragraph = [];
    list = null;
  };

  for (const raw of source.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    const heading = /^(#{2,3})\s+(.*)$/.exec(line);
    if (!line) {
      flush();
    } else if (heading) {
      flush();
      const text = heading[2];
      blocks.push({ kind: heading[1].length === 2 ? "h2" : "h3", text, id: slugify(text) });
    } else if (/^[-*]\s+/.test(line)) {
      if (paragraph.length) flush();
      list ??= [];
      list.push(line.replace(/^[-*]\s+/, ""));
    } else {
      if (list) flush();
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}

/** Títulos de nível 2 (para o sumário). */
export function markdownHeadings(source: string): { id: string; text: string }[] {
  return parseMarkdown(source).flatMap((b) => (b.kind === "h2" ? [{ id: b.id, text: b.text }] : []));
}

const SAFE_URL = /^(https?:\/\/|mailto:|tel:|\/)/i;

/** **negrito** e [texto](url) dentro de uma linha. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const key = `${match.index}`;
    if (match[1] !== undefined) {
      out.push(
        <strong key={key} className="font-semibold text-ink">
          {match[1]}
        </strong>,
      );
    } else {
      const [label, href] = [match[2], match[3]];
      if (!SAFE_URL.test(href)) out.push(label);
      else if (href.startsWith("/"))
        out.push(
          <Link key={key} href={href} className="font-semibold text-accent-strong underline underline-offset-2">
            {label}
          </Link>,
        );
      else
        out.push(
          <a
            key={key}
            href={href}
            className="font-semibold text-accent-strong underline underline-offset-2"
            {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {label}
          </a>,
        );
    }
    last = pattern.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function SimpleMarkdown({ source, className }: { source: string; className?: string }) {
  return (
    <div className={className}>
      {parseMarkdown(source).map((block, i) => {
        switch (block.kind) {
          case "h2":
            return (
              <h2 key={i} id={block.id} className="mt-14 scroll-mt-28 text-[clamp(1.6rem,3vw,2.25rem)] font-normal leading-tight first:mt-0">
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={block.id} className="mt-8 scroll-mt-28 text-xl font-normal">
                {block.text}
              </h3>
            );
          case "ul":
            return (
              <ul key={i} className="mt-4 space-y-2">
                {block.items.map((item, j) => (
                  <li key={j} className="relative pl-6 before:absolute before:left-0 before:top-[0.7em] before:h-px before:w-3 before:bg-accent">
                    {inline(item)}
                  </li>
                ))}
              </ul>
            );
          default:
            return (
              <p key={i} className="mt-4">
                {inline(block.text)}
              </p>
            );
        }
      })}
    </div>
  );
}
