"use client";

import { X } from "@phosphor-icons/react";

import type { PropertyFilters } from "@/lib/data/types";
import { PURPOSE_LABELS, TYPE_LABELS } from "@/lib/labels";
import { formatArea, formatCurrencyCompact } from "@/lib/utils";

import { useCatalog } from "./catalog-state";

interface Chip {
  key: string;
  label: string;
  remove: Partial<PropertyFilters>;
}

function chipsFor(f: PropertyFilters): Chip[] {
  const chips: Chip[] = [];
  if (f.q) chips.push({ key: "q", label: `“${f.q}”`, remove: { q: undefined } });
  if (f.purpose) chips.push({ key: "purpose", label: PURPOSE_LABELS[f.purpose], remove: { purpose: undefined, minPrice: undefined, maxPrice: undefined } });
  if (f.type) chips.push({ key: "type", label: TYPE_LABELS[f.type], remove: { type: undefined } });
  if (f.city) chips.push({ key: "city", label: f.city, remove: { city: undefined, neighborhood: undefined } });
  if (f.neighborhood) chips.push({ key: "neighborhood", label: f.neighborhood, remove: { neighborhood: undefined } });
  if (f.minBedrooms) chips.push({ key: "bedrooms", label: `${f.minBedrooms}+ quartos`, remove: { minBedrooms: undefined } });
  if (f.minPrice !== undefined || f.maxPrice !== undefined) {
    const label =
      f.minPrice !== undefined && f.maxPrice !== undefined
        ? `${formatCurrencyCompact(f.minPrice)} – ${formatCurrencyCompact(f.maxPrice)}`
        : f.minPrice !== undefined
          ? `A partir de ${formatCurrencyCompact(f.minPrice)}`
          : `Até ${formatCurrencyCompact(f.maxPrice ?? 0)}`;
    chips.push({ key: "price", label, remove: { minPrice: undefined, maxPrice: undefined } });
  }
  if (f.minArea !== undefined || f.maxArea !== undefined) {
    const label = `${f.minArea !== undefined ? formatArea(f.minArea) : "0 m²"} – ${f.maxArea !== undefined ? formatArea(f.maxArea) : "máx."}`;
    chips.push({ key: "area", label: `Área ${label}`, remove: { minArea: undefined, maxArea: undefined } });
  }
  return chips;
}

export function ActiveFilterChips() {
  const { filters, update, replaceAll } = useCatalog();
  const chips = chipsFor(filters);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 pt-4" aria-label="Filtros ativos">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => update(chip.remove)}
          className="group inline-flex items-center gap-1.5 border border-ink/40 bg-paper py-1.5 pl-3 pr-2 text-sm transition-colors hover:border-ink"
          aria-label={`Remover filtro: ${chip.label}`}
        >
          {chip.label}
          <X size={14} aria-hidden className="text-surface-600 group-hover:text-ink" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => replaceAll(filters.sort ? { sort: filters.sort } : {})}
        className="ml-1 text-sm font-semibold text-accent-strong underline-offset-4 hover:underline"
      >
        Limpar tudo
      </button>
    </div>
  );
}
