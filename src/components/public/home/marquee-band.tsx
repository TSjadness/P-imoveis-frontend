import { Asterisk } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { Marquee } from "@/components/fx/marquee";
import type { HomeSection } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export interface MarqueeEntry {
  label: string;
  href: string;
}

/**
 * Faixa Sol com cidades, bairros e tipos em tipografia enorme: palavras cheias e em contorno se alternam.
 * O contorno usa -webkit-text-fill-color transparente com a cor do texto mantida em Tinta: leitores de tela e o
 * cálculo de contraste continuam vendo Tinta sobre Sol (6,1:1), e o hover inverte cheio/contorno.
 */
export function MarqueeBand({ section, entries }: { section: HomeSection; entries: MarqueeEntry[] }) {
  if (entries.length === 0) return null;
  return (
    <section aria-label={section.title} className="overflow-hidden bg-accent py-5 text-ink md:py-7">
      <Marquee pauseOnHover className="[--duration:70s] [--gap:3rem]">
        {entries.map((entry, i) => {
          const outline = i % 2 === 1;
          return (
            <Link
              key={entry.href + entry.label}
              href={entry.href}
              className={cn(
                "flex items-center gap-[var(--gap)] whitespace-nowrap font-display text-[clamp(3.5rem,9vw,8rem)] font-extrabold uppercase leading-none tracking-[-0.04em] [-webkit-text-stroke:2px_var(--brand-ink)] transition-[-webkit-text-fill-color] duration-300",
                outline
                  ? "[-webkit-text-fill-color:transparent] hover:[-webkit-text-fill-color:var(--brand-ink)]"
                  : "[-webkit-text-fill-color:var(--brand-ink)] hover:[-webkit-text-fill-color:transparent]",
              )}
            >
              {entry.label}
              <Asterisk size={44} weight="bold" aria-hidden className="shrink-0 [-webkit-text-stroke:0]" />
            </Link>
          );
        })}
      </Marquee>
    </section>
  );
}
