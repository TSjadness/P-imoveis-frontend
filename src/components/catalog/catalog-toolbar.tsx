"use client";

import { ListBullets, SquaresFour } from "@phosphor-icons/react";

import { FieldSelect } from "@/components/forms/field-select";
import type { PropertySort } from "@/lib/data/types";
import { PROPERTY_SORTS } from "@/lib/data/types";
import { SORT_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

import { useCatalog, type CatalogView } from "./catalog-state";

const VIEWS: { value: CatalogView; label: string; icon: typeof SquaresFour }[] = [
  { value: "grade", label: "Grade", icon: SquaresFour },
  { value: "lista", label: "Lista", icon: ListBullets },
];

export function CatalogToolbar({ total }: { total: number }) {
  const { filters, view, update, setView, isPending } = useCatalog();

  return (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b hairline pb-3 md:gap-4 md:pb-5">
      <p className="text-surface-700" aria-live="polite">
        <strong className="font-mono text-3xl font-semibold text-ink tabular-nums md:text-4xl">{total}</strong>{" "}
        {total === 1 ? "imóvel encontrado" : "imóveis encontrados"}
        {isPending && <span className="ml-2 text-sm">· atualizando…</span>}
      </p>

      <div className="flex w-full items-end gap-2 sm:w-auto">
        <FieldSelect
          className="min-w-0 flex-1 sm:w-48 sm:flex-none"
          label="Ordenar por"
          placeholder={SORT_LABELS.recentes}
          size="normal"
          value={filters.sort && filters.sort !== "recentes" ? filters.sort : ""}
          onChange={(v) => update({ sort: (v || undefined) as PropertySort | undefined })}
          options={PROPERTY_SORTS.filter((s) => s !== "recentes").map((s) => ({ value: s, label: SORT_LABELS[s] }))}
        />

        <div role="radiogroup" aria-label="Visualização" className="hidden h-10 rounded-sm border border-surface-300 bg-paper p-0.5 sm:flex">
          {VIEWS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={view === value}
              aria-label={`Visualizar em ${label.toLowerCase()}`}
              onClick={() => setView(value)}
              className={cn(
                "inline-flex w-9 items-center justify-center rounded-xs transition-colors",
                view === value ? "bg-ink text-paper" : "text-surface-600 hover:text-ink",
              )}
            >
              <Icon size={18} aria-hidden />
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
