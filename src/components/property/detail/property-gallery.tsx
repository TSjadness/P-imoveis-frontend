"use client";

import { Images } from "@phosphor-icons/react";
import Image from "next/image";
import { Galleria, type GalleriaPassThroughMethodOptions } from "primereact/galleria";
import { useEffect, useRef, useState, ViewTransition } from "react";

import type { MediaItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";

const MOSAIC_SLOTS = 5;

/**
 * Mosaico (capa grande + até 4 miniaturas) e lightbox em tela cheia com o Galleria da
 * PrimeReact 10 (modo fullScreen). Setas do teclado navegam; Esc e o "X" fecham.
 */
export function PropertyGallery({ media, title, transitionName }: { media: MediaItem[]; title: string; transitionName?: string }) {
  const galleria = useRef<Galleria>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const total = media.length;

  useEffect(() => {
    if (!open || total < 2) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setActive((i) => (i + 1) % total);
      if (event.key === "ArrowLeft") setActive((i) => (i - 1 + total) % total);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, total]);

  if (total === 0) {
    return <div className="grid aspect-[16/9] place-items-center rounded-sm bg-surface-200 text-surface-600">Imóvel sem fotos</div>;
  }

  const slots = media.slice(0, MOSAIC_SLOTS);
  const remaining = total - slots.length;

  function openAt(index: number) {
    setActive(index);
    galleria.current?.show();
  }

  return (
    <>
      <div
        className={cn(
          "grid h-[min(68vh,40rem)] gap-2 overflow-hidden rounded-sm md:h-[min(62vh,36rem)]",
          slots.length > 1 && "md:grid-cols-4 md:grid-rows-2",
        )}
      >
        {slots.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => openAt(i)}
            className={cn(
              "group relative overflow-hidden bg-surface-200",
              i === 0 ? "md:col-span-2 md:row-span-2" : "hidden md:block",
              slots.length === 2 && i === 1 && "md:col-span-2 md:row-span-2",
              slots.length === 3 && i > 0 && "md:col-span-2",
              slots.length === 4 && i === 3 && "md:col-span-2",
            )}
            aria-label={`Abrir foto ${i + 1} de ${total} em tela cheia`}
          >
            {/* Só a capa leva o mesmo nome da foto do card (ver PropertyCard): é o destino do morph. As outras
                fotos ficam fora do ViewTransition para não criar fronteiras à toa. */}
            {i === 0 && transitionName ? (
              <ViewTransition name={transitionName} share="morph" default="none">
              <Image
                src={item.url}
                alt={item.alt}
                fill
                loading={i === 0 ? "eager" : undefined}
                fetchPriority={i === 0 ? "high" : undefined}
                quality={i === 0 ? 85 : 75}
                sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "25vw"}
                className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
              />
              </ViewTransition>
            ) : (
              <Image
                src={item.url}
                alt={item.alt}
                fill
                loading={i === 0 ? "eager" : undefined}
                fetchPriority={i === 0 ? "high" : undefined}
                quality={i === 0 ? 85 : 75}
                sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "25vw"}
                className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
              />
            )}
            {i === slots.length - 1 && remaining > 0 && (
              <span className="absolute inset-0 grid place-items-center bg-ink/55 font-display text-3xl text-paper">+{remaining}</span>
            )}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => openAt(0)}
        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-accent-strong underline-offset-4 hover:underline"
      >
        <Images size={18} aria-hidden />
        Ver todas as {total} fotos
      </button>

      <Galleria
        ref={galleria}
        value={media}
        activeIndex={active}
        onItemChange={(e) => setActive(e.index)}
        onShow={() => setOpen(true)}
        onHide={() => setOpen(false)}
        fullScreen
        circular
        showItemNavigators={total > 1}
        showThumbnails={total > 1}
        numVisible={Math.min(total, 7)}
        header={
          <p className="flex items-baseline gap-3 px-5 py-4 text-paper" aria-live="polite">
            <span className="font-display text-xl tabular-nums">
              {active + 1} / {total}
            </span>
            <span className="hidden truncate text-sm text-paper/70 sm:inline">{title}</span>
          </p>
        }
        item={(item: MediaItem) => (
          <span className="relative block h-[calc(100dvh-11rem)] w-screen">
            <Image src={item.url} alt={item.alt} fill sizes="100vw" quality={85} className="object-contain" />
          </span>
        )}
        thumbnail={(item: MediaItem) => (
          <span className="relative block h-14 w-20 overflow-hidden rounded-xs">
            <Image src={item.url} alt="" fill sizes="80px" quality={60} className="object-cover" />
          </span>
        )}
        pt={{
          // Só posiciona a máscara quando aberta; fechada, ela não pode cobrir a página.
          mask: ({ state }: GalleriaPassThroughMethodOptions) => ({
            className: state.visible ? "fixed inset-0 flex items-center justify-center bg-ink" : "",
            // A máscara tem role="dialog" + aria-modal, mas a Prime não lhe dá nome.
            "aria-label": `Galeria de fotos: ${title}`,
          }),
          root: { className: "flex h-full w-full flex-col" },
          closeButton: {
            className:
              "absolute right-4 top-3 z-10 inline-flex size-11 items-center justify-center bg-paper/10 text-paper hover:bg-paper/20",
          },
          previousItemButton: {
            className:
              "fixed left-3 top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-paper/10 text-paper hover:bg-paper/25 md:left-6",
          },
          nextItemButton: {
            className:
              "fixed right-3 top-1/2 z-10 inline-flex size-12 -translate-y-1/2 items-center justify-center bg-paper/10 text-paper hover:bg-paper/25 md:right-6",
          },
          thumbnailContainer: { className: "flex flex-row justify-center bg-transparent p-4" },
          thumbnailItem: {
            className: "flex shrink-0 grow-0 cursor-pointer items-center justify-center px-1 opacity-50 hover:opacity-90",
          },
          previousThumbnailButton: { className: "hidden" },
          nextThumbnailButton: { className: "hidden" },
        }}
      />
    </>
  );
}
