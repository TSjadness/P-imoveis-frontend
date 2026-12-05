"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";

import type { MediaItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";

export interface NeighborhoodEntry {
  name: string;
  city: string;
  count: number;
  href: string;
  image?: MediaItem;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Desktop: galeria "sanfona" horizontal. Cada bairro é uma faixa de foto; a faixa em foco (passando o mouse, focando com
 * o teclado ou escolhida no esquema ao lado) se expande e mostra nome, cidade e quantidade, enquanto as demais ficam
 * como tiras com o nome na vertical. A expansão é só flex-grow + opacidade (compositor) e some com movimento reduzido.
 * Celular: carrossel horizontal de cards com rolagem por encaixe.
 */
export function NeighborhoodsList({
  entries,
  active,
  onActiveChange,
}: {
  entries: NeighborhoodEntry[];
  /** Bairro em foco (compartilhado com o esquema ao lado). */
  active: number | null;
  onActiveChange: (index: number | null) => void;
}) {
  const shown = active ?? 0;
  const repeated = new Set(entries.map((e) => e.name).filter((name, i, all) => all.indexOf(name) !== i));

  return (
    <>
      {/* Desktop */}
      <ul aria-label="Bairros" className="mt-12 hidden h-[28rem] gap-1.5 md:flex">
        {entries.map((entry, i) => {
          const open = shown === i;
          return (
            <li
              key={`${entry.city}-${entry.name}`}
              className={cn(
                "relative min-w-0 overflow-hidden rounded-xl bg-ink transition-[flex-grow] duration-700 ease-editorial motion-reduce:transition-none",
                open ? "grow-[5]" : "grow",
                "basis-0",
              )}
            >
              <Link
                href={entry.href}
                onPointerEnter={() => onActiveChange(i)}
                onFocus={() => onActiveChange(i)}
                aria-label={`${entry.name}, ${entry.city}: ${entry.count} ${entry.count === 1 ? "imóvel" : "imóveis"}`}
                className="group absolute inset-0 block text-paper focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent"
              >
                {entry.image && (
                  <Image
                    src={entry.image.url}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 40vw, 50vw"
                    quality={60}
                    className={cn(
                      "object-cover transition-[transform,filter] duration-[900ms] ease-editorial motion-reduce:transition-none",
                      open ? "scale-100 grayscale-0" : "scale-110 grayscale",
                    )}
                  />
                )}
                <span aria-hidden className={cn("absolute inset-0 transition-colors duration-700", open ? "bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" : "bg-ink/70")} />

                <span aria-hidden className="absolute left-3 top-3 font-mono text-xs tabular-nums text-paper/90">
                  {pad(i + 1)}
                </span>

                {/* Faixa fechada: nome na vertical */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-xl font-extrabold tracking-[-0.02em] [writing-mode:vertical-rl] rotate-180 transition-opacity duration-300",
                    open ? "opacity-0" : "opacity-100 delay-200",
                  )}
                >
                  {entry.name}
                </span>

                {/* Faixa aberta: dados */}
                <span
                  className={cn(
                    "absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 transition-[opacity,transform] duration-500",
                    open ? "translate-y-0 opacity-100 delay-300" : "pointer-events-none translate-y-3 opacity-0",
                  )}
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-xs uppercase tracking-[0.08em] text-accent-light">
                      {entry.city} · {entry.count} {entry.count === 1 ? "imóvel" : "imóveis"}
                    </span>
                    <span className="mt-2 block truncate font-display text-[clamp(2rem,3.4vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em]">
                      {entry.name}
                      {repeated.has(entry.name) && <span className="sr-only"> ({entry.city})</span>}
                    </span>
                  </span>
                  <span className="grid size-11 shrink-0 place-items-center bg-accent text-ink transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                    <ArrowUpRight size={22} weight="bold" aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Celular */}
      <ul className="-mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:hidden" aria-label="Bairros">
        {entries.map((entry, i) => (
          <li key={`${entry.city}-${entry.name}-m`} className="w-[72vw] shrink-0 snap-start">
            <Link href={entry.href} className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-ink text-paper">
              {entry.image && <Image src={entry.image.url} alt="" fill sizes="72vw" quality={60} className="object-cover" />}
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-transparent" />
              <span aria-hidden className="absolute left-3 top-3 font-mono text-xs tabular-nums">
                {pad(i + 1)}
              </span>
              <span className="absolute inset-x-0 bottom-0 p-4">
                <span className="block font-mono text-xs uppercase tracking-[0.08em] text-accent-light">
                  {entry.city} · {entry.count} {entry.count === 1 ? "imóvel" : "imóveis"}
                </span>
                <span className="mt-1 block font-display text-3xl font-extrabold leading-none tracking-[-0.035em]">{entry.name}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
