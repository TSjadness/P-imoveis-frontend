"use client";

import { ImageSquare, Trash, UploadSimple } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type DragEvent } from "react";

import { CAPTURE_PHOTOS, photoProblem } from "@/lib/validation/capture";
import { cn } from "@/lib/utils";

export interface PickedPhoto {
  id: string;
  file: File;
  /** URL local (blob:) para o preview. */
  preview: string;
}

/**
 * Seleção de até 6 fotos com arrastar-e-soltar, validação de tipo/tamanho e preview.
 * Os previews usam <img> com blob: local (next/image não otimiza blobs do navegador).
 */
export function PhotoPicker({ photos, onChange }: { photos: PickedPhoto[]; onChange: (photos: PickedPhoto[]) => void }) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);

  // Libera os blobs quando o componente sai da tela.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  function add(files: FileList | File[]) {
    const next = [...photos];
    const issues: string[] = [];
    for (const file of Array.from(files)) {
      const problem = photoProblem(file);
      if (problem) {
        issues.push(problem);
        continue;
      }
      if (next.length >= CAPTURE_PHOTOS.max) {
        issues.push(`Limite de ${CAPTURE_PHOTOS.max} fotos: "${file.name}" ficou de fora.`);
        continue;
      }
      next.push({ id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`, file, preview: URL.createObjectURL(file) });
    }
    setProblems(issues);
    onChange(next);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(id: string) {
    const target = photos.find((p) => p.id === id);
    if (target) URL.revokeObjectURL(target.preview);
    onChange(photos.filter((p) => p.id !== id));
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files.length) add(event.dataTransfer.files);
  }

  const full = photos.length >= CAPTURE_PHOTOS.max;

  return (
    <div className="flex flex-col gap-4">
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors",
          "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent-strong",
          dragging ? "border-brand bg-primary-50" : "border-surface-400 bg-paper hover:border-ink",
          full && "pointer-events-none opacity-60",
        )}
      >
        <UploadSimple size={32} aria-hidden className="text-brand" />
        <span className="font-semibold">{full ? "Limite de fotos atingido" : "Toque para escolher ou arraste as fotos aqui"}</span>
        <span className="text-sm text-surface-700">
          JPG, PNG, WEBP ou AVIF · até 8 MB cada · {photos.length}/{CAPTURE_PHOTOS.max}
        </span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple
          accept={CAPTURE_PHOTOS.accept}
          disabled={full}
          onChange={(e) => e.target.files && add(e.target.files)}
          className="sr-only"
          aria-describedby={problems.length ? `${inputId}-problems` : undefined}
        />
      </label>

      {problems.length > 0 && (
        <ul id={`${inputId}-problems`} role="alert" className="space-y-1 text-sm font-medium text-accent-strong">
          {problems.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}

      {photos.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Fotos selecionadas">
          {photos.map((photo, i) => (
            <li key={photo.id} className="group relative aspect-[4/3] overflow-hidden bg-surface-200">
              {/* eslint-disable-next-line @next/next/no-img-element -- preview local (blob:), sem otimização possível */}
              <img src={photo.preview} alt={`Foto ${i + 1}: ${photo.file.name}`} className="size-full object-cover" />
              {i === 0 && (
                <span className="absolute left-2 top-2 inline-flex items-center gap-1 bg-ink/85 px-2 py-1 text-xs font-semibold text-paper">
                  <ImageSquare size={14} aria-hidden />
                  Capa
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(photo.id)}
                className="absolute right-2 top-2 inline-flex size-9 items-center justify-center bg-paper text-ink transition-colors hover:bg-accent"
                aria-label={`Remover a foto ${i + 1}`}
              >
                <Trash size={18} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
