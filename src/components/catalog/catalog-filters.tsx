"use client";

import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState } from "react";

import { ChoiceGroup } from "@/components/forms/choice-group";
import { FieldSelect } from "@/components/forms/field-select";
import { RangeSlider } from "@/components/ui/range-slider";
import type { PropertyFacets, PropertyPurpose, PropertyType } from "@/lib/data/types";
import { PROPERTY_TYPES } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { cn, formatArea, formatCurrencyCompact, sliderBounds } from "@/lib/utils";

import { useCatalog } from "./catalog-state";

const SEARCH_DEBOUNCE_MS = 450;

/** Campo de busca livre com debounce. Ressincroniza quando a URL muda por outro caminho (ex.: "limpar tudo"). */
export function SearchField({ compact = false }: { compact?: boolean }) {
  const { filters, update } = useCatalog();
  const id = useId();
  const [text, setText] = useState(filters.q ?? "");
  const [lastExternal, setLastExternal] = useState(filters.q ?? "");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Ajuste de estado durante o render (padrão recomendado pelo React em vez de useEffect).
  if ((filters.q ?? "") !== lastExternal) {
    setLastExternal(filters.q ?? "");
    if ((filters.q ?? "") !== text.trim()) setText(filters.q ?? "");
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  function onChange(value: string) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: value.trim() || undefined }), SEARCH_DEBOUNCE_MS);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={cn("font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color", compact && "sr-only")}>
        Buscar
      </label>
      <div className="relative">
        <MagnifyingGlass size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-600" />
        <input
          id={id}
          type="search"
          value={text}
          onChange={(e) => onChange(e.target.value)}
          placeholder={compact ? "Busque por bairro, código ou característica (ex.: piscina)" : "Bairro, código, piscina…"}
          autoComplete="off"
          className="w-full border border-surface-500 bg-paper py-2.5 pl-10 pr-9 text-[0.95rem] outline-none transition-colors placeholder:text-surface-500 hover:border-ink focus:border-ink focus:outline-2 focus:outline-offset-2 focus:outline-accent-strong"
        />
        {text && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-sm text-surface-600 hover:bg-surface-100"
            aria-label="Limpar busca"
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

interface RangeFieldProps {
  label: string;
  bounds: { min: number; max: number };
  value: [number | undefined, number | undefined];
  format: (n: number) => string;
  onCommit: (range: [number | undefined, number | undefined]) => void;
}

/** Slider de duas pontas: mostra o valor ao arrastar e só atualiza a URL ao soltar. */
function RangeField({ label, bounds, value, format, onCommit }: RangeFieldProps) {
  const labelId = useId();
  const { step, min, max } = sliderBounds(bounds.min, bounds.max, 50);
  const current: [number, number] = [value[0] ?? min, value[1] ?? max];
  const [dragging, setDragging] = useState<[number, number] | null>(null);
  const [low, high] = dragging ?? current;
  const disabled = min >= max;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3">
        <span id={labelId} className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
          {label}
        </span>
        <span className="font-mono text-sm font-semibold tabular-nums">
          {format(low)} – {format(high)}
        </span>
      </div>
      <RangeSlider
        value={[low, high]}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        labelledBy={labelId}
        onChange={setDragging}
        onCommit={([a, b]) => {
          setDragging(null);
          onCommit([a > min ? a : undefined, b < max ? b : undefined]);
        }}
      />
    </div>
  );
}

/** Bloco de filtro com rótulo e fio superior. */
function Group({ children }: { children: React.ReactNode }) {
  return <div className="border-t border-ink/15 px-5 py-5 first:border-t-0">{children}</div>;
}

/**
 * Filtros do catálogo. `variant="card"` (coluna lateral do desktop) = cartão com borda, cabeçalho com a contagem de filtros
 * ativos e fios entre os grupos; `"bare"` (gaveta do celular) = só os grupos, o cabeçalho é o da própria gaveta.
 */
export function CatalogFilters({
  facets,
  className,
  variant = "card",
  advancedOnly = false,
}: {
  facets: PropertyFacets;
  className?: string;
  variant?: "card" | "bare";
  /** Esconde busca, finalidade e tipo (já ficam na barra rápida do catálogo). */
  advancedOnly?: boolean;
}) {
  const { filters, update, replaceAll } = useCatalog();
  const purposeCount = (p: PropertyPurpose) => facets.purposes.find((f) => f.value === p)?.count ?? 0;
  const neighborhoods = filters.city ? (facets.neighborhoods[filters.city] ?? []) : [];
  const activeCount = Object.keys(filters).filter((k) => !["sort", "page"].includes(k)).length;

  return (
    <div className={cn("flex flex-col", variant === "card" && "border border-ink/25 bg-paper", className)}>
      {variant === "card" && (
        <div className="flex items-center justify-between border-b border-ink/25 bg-ink px-5 py-3 text-paper">
          <h2 className="font-mono text-xs font-medium uppercase tracking-[0.08em]">Filtros</h2>
          {activeCount > 0 ? (
            <button
              type="button"
              onClick={() => replaceAll(filters.sort ? { sort: filters.sort } : {})}
              className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.06em] text-accent-light transition-colors hover:text-paper"
            >
              <span className="grid min-w-5 place-items-center bg-accent px-1 text-[0.7rem] font-semibold text-ink">{activeCount}</span>
              Limpar
            </button>
          ) : (
            <span className="font-mono text-xs uppercase tracking-[0.06em] text-paper/60">Nenhum ativo</span>
          )}
        </div>
      )}
      {!advancedOnly && (
      <>
      <Group>
        <SearchField />
      </Group>

      <Group>
      <ChoiceGroup
        layout="joined"
        label="Finalidade"
        value={filters.purpose ?? ""}
        onChange={(v) => update({ purpose: (v || undefined) as PropertyPurpose | undefined, minPrice: undefined, maxPrice: undefined })}
        choices={[
          { value: "", label: "Todas" },
          { value: "venda", label: "Comprar", count: purposeCount("venda") },
          { value: "aluguel", label: "Alugar", count: purposeCount("aluguel") },
        ]}
      />
      </Group>

      <Group>
      <ChoiceGroup
        label="Tipo de imóvel"
        layout="chips"
        value={filters.type ?? ""}
        onChange={(v) => update({ type: (v || undefined) as PropertyType | undefined })}
        choices={[
          { value: "", label: "Todos os tipos" },
          ...PROPERTY_TYPES.map((t) => ({
            value: t,
            label: TYPE_LABELS[t],
            count: facets.types.find((f) => f.value === t)?.count ?? 0,
          })),
        ]}
      />
      </Group>
      </>
      )}

      <Group>
      <div className="flex flex-col gap-4">
      <FieldSelect
        label="Cidade"
        placeholder="Todas as cidades"
        size="normal"
        value={filters.city ?? ""}
        onChange={(v) => update({ city: v || undefined, neighborhood: undefined })}
        options={facets.cities.map((c) => ({ value: c.value, label: c.value, count: c.count }))}
      />
      <FieldSelect
        label="Bairro"
        placeholder={filters.city ? "Todos os bairros" : "Escolha a cidade"}
        size="normal"
        disabled={!filters.city}
        value={filters.neighborhood ?? ""}
        onChange={(v) => update({ neighborhood: v || undefined })}
        options={neighborhoods.map((n) => ({ value: n.value, label: n.value, count: n.count }))}
      />
      </div>
      </Group>

      <Group>
      <ChoiceGroup
        layout="chips"
        label="Quartos"
        value={filters.minBedrooms ? String(filters.minBedrooms) : ""}
        onChange={(v) => update({ minBedrooms: v ? Number(v) : undefined })}
        choices={[
          { value: "", label: "Qualquer" },
          ...facets.bedrooms.map((b) => ({ value: b.value, label: `${b.value}+`, count: b.count })),
        ]}
      />
      </Group>

      <Group>
      <RangeField
        key={`price-${filters.purpose ?? "all"}`}
        label={filters.purpose === "aluguel" ? "Aluguel (mensal)" : "Faixa de preço"}
        bounds={facets.price}
        value={[filters.minPrice, filters.maxPrice]}
        format={formatCurrencyCompact}
        onCommit={([minPrice, maxPrice]) => update({ minPrice, maxPrice })}
      />

      <div className="mt-6">
      <RangeField
        label="Área"
        bounds={facets.area}
        value={[filters.minArea, filters.maxArea]}
        format={formatArea}
        onCommit={([minArea, maxArea]) => update({ minArea, maxArea })}
      />
      </div>
      </Group>

      {variant === "bare" && activeCount > 0 && (
        <div className="px-5 pb-5">
          <button
            type="button"
            onClick={() => replaceAll(filters.sort ? { sort: filters.sort } : {})}
            className="text-sm font-semibold text-accent-strong underline-offset-4 hover:underline"
          >
            Limpar todos os filtros
          </button>
        </div>
      )}
    </div>
  );
}
