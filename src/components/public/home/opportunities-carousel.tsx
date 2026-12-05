"use client";

import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface Slide {
  id: string;
  node: ReactNode;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Carrossel por rolagem nativa com encaixe (scroll-snap): no celular o dedo arrasta com inércia do próprio navegador,
 * no desktop os botões quadrados rolam um card por vez. Mostra posição ("02 / 05"), barra de progresso e desabilita as
 * setas nas pontas. Setas do teclado funcionam com o foco na trilha. Os cards chegam prontos do servidor.
 */
export function OpportunitiesCarousel({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [current, setCurrent] = useState(1);

  const sync = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const ratio = max > 0 ? el.scrollLeft / max : 0;
    setProgress(ratio);
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2 });
    const first = el.children[0] as HTMLElement | undefined;
    const step = first ? first.offsetWidth + 16 : 1;
    setCurrent(Math.min(slides.length, Math.round(el.scrollLeft / step) + 1));
  }, [slides.length]);

  useEffect(() => {
    sync();
    const el = track.current;
    if (!el) return;
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    return () => observer.disconnect();
  }, [sync]);

  function scrollByCard(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const step = first ? first.offsetWidth + 16 : el.clientWidth;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByCard(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByCard(-1);
    }
  }

  const navButton =
    "grid size-12 place-items-center border border-paper/40 text-paper transition-[background-color,color,border-color,opacity] duration-300 hover:border-accent hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-30";

  return (
    <section aria-roledescription="carrossel" aria-label={label} className="mt-12">
      <ul
        ref={track}
        onScroll={sync}
        onKeyDown={onKeyDown}
        tabIndex={0}
        aria-label={`${label}: use as setas do teclado para navegar`}
        className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:-mx-0 sm:scroll-px-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.id}
            aria-label={`${i + 1} de ${slides.length}`}
            className="w-[82%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
          >
            {slide.node}
          </li>
        ))}
      </ul>

      <div className="mt-8 flex items-center gap-6">
        <p className="font-mono text-sm tabular-nums text-paper/80" aria-live="polite">
          <span className="text-paper">{pad(current)}</span> / {pad(slides.length)}
        </p>
        <div aria-hidden className="relative h-px flex-1 bg-paper/25">
          <span
            className="absolute inset-y-[-1px] left-0 block h-[3px] w-1/4 bg-accent transition-[left] duration-200 ease-out motion-reduce:transition-none"
            style={{ left: `${progress * 75}%` }}
          />
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scrollByCard(-1)} disabled={edges.start} aria-label="Imóvel anterior" className={navButton}>
            <ArrowLeft size={20} weight="bold" aria-hidden />
          </button>
          <button type="button" onClick={() => scrollByCard(1)} disabled={edges.end} aria-label="Próximo imóvel" className={cn(navButton)}>
            <ArrowRight size={20} weight="bold" aria-hidden />
          </button>
        </div>
      </div>
    </section>
  );
}
