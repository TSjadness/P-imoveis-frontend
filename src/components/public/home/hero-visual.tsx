"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { AnimatePresence, m, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import type { MediaItem } from "@/lib/data/types";

export interface HeroSlide {
  media: MediaItem;
  href: string;
  code: string;
  place: string;
}

const INTERVAL_MS = 7000;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Fundo do hero: as fotos dos imóveis em destaque em tela cheia, com Ken Burns (zoom lento em CSS) e corte suave por
 * opacidade. A primeira foto é o LCP (eager + fetchPriority alto); as demais só carregam quando entram.
 * Renderiza o fundo (atrás do conteúdo) e, no topo direito, o cartão do imóvel com contador e os "cortes" do slideshow.
 * Deve ficar dentro de um elemento `relative` (a <section> do hero).
 */
export function HeroVisual({ slides }: { slides: HeroSlide[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reduceMotion || paused || slides.length < 2) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [reduceMotion, paused, slides.length]);

  const current = slides[index];
  if (!current) return null;

  return (
    <>
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden bg-ink">
        <AnimatePresence initial={false}>
          <m.div
            key={current.media.id}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="absolute inset-0 animate-kenburns">
              <Image
                src={current.media.url}
                alt=""
                fill
                loading={index === 0 ? "eager" : undefined}
                fetchPriority={index === 0 ? "high" : undefined}
                sizes="100vw"
                quality={70}
                className="object-cover"
              />
            </div>
          </m.div>
        </AnimatePresence>
        {/* Escurece a foto para o texto Papel passar AA em qualquer imagem; mais forte embaixo, onde fica o console. */}
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-ink via-ink/70 to-transparent" />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-10">
        <div className="container-editorial flex justify-end pt-5">
          <div
            className="pointer-events-auto flex max-w-[19rem] flex-col gap-3 rounded-xl border border-paper/30 bg-ink/70 p-3 text-paper"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <Link href={current.href} className="group flex items-center justify-between gap-4">
              <span className="min-w-0">
                <span className="block font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-accent-light">
                  {pad(index + 1)} / {pad(slides.length)} · {current.code}
                </span>
                <span className="mt-0.5 block truncate text-sm font-semibold">{current.place}</span>
              </span>
              <ArrowUpRight size={20} aria-hidden className="shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
            {slides.length > 1 && (
              <div role="tablist" aria-label="Fotos em destaque" className="flex gap-1.5">
                {slides.map((slide, i) => (
                  <button
                    key={slide.media.id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Mostrar ${slide.place}`}
                    onClick={() => setIndex(i)}
                    className="relative h-6 flex-1 before:absolute before:inset-x-0 before:top-1/2 before:h-1 before:-translate-y-1/2 before:bg-paper/30 before:transition-colors aria-selected:before:bg-accent"
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
