"use client";

import { ArrowLeft, ArrowRight, DotsSixVertical, ImageSquare, SpinnerGap, Star, Trash, UploadSimple } from "@phosphor-icons/react";
import Image from "next/image";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";

import { uploadImage } from "@/app/admin/actions/media";
import { toast } from "@/components/ui/toast";
import type { MediaItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";
import { CAPTURE_PHOTOS, photoProblem } from "@/lib/validation/capture";

interface MediaManagerProps {
  value: MediaItem[];
  onChange: (media: MediaItem[]) => void;
  /** Texto alternativo padrão das novas fotos (ex.: título do imóvel). */
  defaultAlt: string;
  max: number;
  /** Só uma imagem (logo, foto do corretor…): sem reordenar nem capa. */
  single?: boolean;
  error?: string;
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/**
 * Fotos do admin: upload múltiplo (uma requisição por arquivo, com progresso), reordenação por
 * arrastar (e por botões, para teclado), capa = primeira, texto alternativo e remoção.
 */
export function MediaManager({ value, onChange, defaultAlt, max, single, error }: MediaManagerProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOverZone, setDragOverZone] = useState(false);
  // Fotos enviadas durante um lote: o `value` só muda quando o pai re-renderiza.
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function upload(files: File[]) {
    const room = max - latest.current.length;
    if (room <= 0) {
      toast.error({ title: "Limite de fotos atingido", description: `No máximo ${max}.` });
      return;
    }
    const batch = files.slice(0, single ? 1 : room);
    if (files.length > batch.length && !single) {
      toast.info({ title: `Só ${batch.length} foto(s) cabem`, description: `O limite é de ${max} fotos.` });
    }

    setUploading({ done: 0, total: batch.length });
    let current = single ? [] : latest.current;
    for (const [i, file] of batch.entries()) {
      const problem = photoProblem(file);
      if (problem) {
        toast.error({ title: "Arquivo ignorado", description: problem });
      } else {
        const data = new FormData();
        data.set("file", file);
        data.set("alt", defaultAlt);
        try {
          const result = await uploadImage(data);
          if (result.ok) {
            current = [...current, result.media];
            onChange(current);
          } else {
            toast.error({ title: "Falha no envio", description: result.message });
          }
        } catch {
          toast.error({ title: "Falha no envio", description: `"${file.name}" não foi enviado. Verifique a conexão.` });
        }
      }
      setUploading({ done: i + 1, total: batch.length });
    }
    setUploading(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function onDropFiles(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragOverZone(false);
    if (event.dataTransfer.files.length) void upload(Array.from(event.dataTransfer.files));
  }

  function onDropItem(index: number) {
    if (dragFrom === null || dragFrom === index) return;
    onChange(move(value, dragFrom, index));
    setDragFrom(null);
  }

  const full = value.length >= max && !single;

  return (
    <div className="flex flex-col gap-4">
      {value.length > 0 && (
        <ul className={cn("grid gap-4", single ? "max-w-xs" : "sm:grid-cols-2 xl:grid-cols-3")} aria-label="Imagens">
          {value.map((media, i) => (
            <li
              key={media.id}
              draggable={!single}
              onDragStart={() => setDragFrom(i)}
              onDragEnd={() => setDragFrom(null)}
              onDragOver={(e) => !single && e.preventDefault()}
              onDrop={() => onDropItem(i)}
              className={cn(
                "flex flex-col border bg-paper transition-[opacity,border-color]",
                dragFrom === i ? "border-brand opacity-50" : "border-ink/10",
              )}
            >
              <div className={cn("group relative overflow-hidden bg-surface-200", single ? "aspect-square" : "aspect-[4/3]", !single && "cursor-grab")}>
                <Image src={media.url} alt={media.alt || ""} fill sizes="(min-width: 1280px) 18rem, (min-width: 640px) 40vw, 90vw" className="object-cover" />
                {!single && i === 0 && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-ink/85 px-2 py-1 text-xs font-semibold text-paper">
                    <ImageSquare size={14} aria-hidden />
                    Capa
                  </span>
                )}
                {!single && (
                  <span aria-hidden className="absolute right-2 top-2 inline-flex size-8 items-center justify-center rounded-sm bg-paper/90 text-ink">
                    <DotsSixVertical size={18} />
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-2 p-3">
                <label className="sr-only" htmlFor={`${inputId}-alt-${i}`}>
                  Descrição da imagem {i + 1}
                </label>
                <input
                  id={`${inputId}-alt-${i}`}
                  value={media.alt}
                  maxLength={200}
                  onChange={(e) => onChange(value.map((m, j) => (j === i ? { ...m, alt: e.target.value } : m)))}
                  placeholder="Descrição (acessibilidade e SEO)"
                  className="w-full rounded-sm border border-surface-300 bg-paper px-2.5 py-1.5 text-sm focus:border-brand focus:outline-2 focus:outline-offset-1 focus:outline-accent-strong"
                />
                <div className="flex items-center gap-1">
                  {!single && (
                    <>
                      <IconButton label="Mover para trás" disabled={i === 0} onClick={() => onChange(move(value, i, i - 1))}>
                        <ArrowLeft size={16} aria-hidden />
                      </IconButton>
                      <IconButton label="Mover para frente" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, i + 1))}>
                        <ArrowRight size={16} aria-hidden />
                      </IconButton>
                      <IconButton label="Usar como capa" disabled={i === 0} onClick={() => onChange(move(value, i, 0))}>
                        <Star size={16} aria-hidden />
                      </IconButton>
                    </>
                  )}
                  <IconButton label="Remover imagem" danger onClick={() => onChange(value.filter((_, j) => j !== i))} className="ml-auto">
                    <Trash size={16} aria-hidden />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          if (dragFrom !== null) return;
          e.preventDefault();
          setDragOverZone(true);
        }}
        onDragLeave={() => setDragOverZone(false)}
        onDrop={onDropFiles}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed px-6 py-8 text-center transition-colors",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong",
          dragOverZone ? "border-brand bg-primary-50" : "border-surface-400 bg-paper hover:border-ink",
          (full || uploading) && "pointer-events-none opacity-60",
          error && "border-accent-strong",
        )}
      >
        {uploading ? (
          <SpinnerGap size={28} aria-hidden className="animate-spin text-brand" />
        ) : (
          <UploadSimple size={28} aria-hidden className="text-brand" />
        )}
        <span className="font-semibold" aria-live="polite">
          {uploading
            ? `Enviando ${uploading.done + 1 > uploading.total ? uploading.total : uploading.done + 1} de ${uploading.total}…`
            : full
              ? "Limite de fotos atingido"
              : single
                ? value.length
                  ? "Trocar imagem"
                  : "Escolher imagem"
                : "Clique para escolher ou arraste as fotos aqui"}
        </span>
        <span className="text-sm text-surface-700">
          JPG, PNG, WEBP ou AVIF · até 8 MB{single ? "" : ` · ${value.length}/${max} · arraste as fotos para reordenar`}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={!single}
          accept={CAPTURE_PHOTOS.accept}
          disabled={full || Boolean(uploading)}
          onChange={(e) => e.target.files && void upload(Array.from(e.target.files))}
          className="sr-only"
        />
      </label>
      {error && <p className="text-sm font-medium text-accent-strong">{error}</p>}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  danger,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-sm border border-surface-300 transition-colors disabled:opacity-35",
        danger ? "hover:border-accent-strong hover:text-accent-strong" : "hover:border-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}
