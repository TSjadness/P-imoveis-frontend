"use client";

import { FadersHorizontal, X } from "@phosphor-icons/react";
import { Sidebar } from "primereact/sidebar";
import { useState } from "react";

import { ChoiceGroup } from "@/components/forms/choice-group";
import type { PropertyFacets, PropertyPurpose, PropertyType } from "@/lib/data/types";
import { PROPERTY_TYPES } from "@/lib/data/types";
import { TYPE_LABELS } from "@/lib/labels";
import { plural } from "@/lib/utils";

import { CatalogFilters, SearchField } from "./catalog-filters";
import { useCatalog } from "./catalog-state";

/**
 * Barra de busca do catálogo (no lugar da antiga coluna lateral): busca livre, finalidade, tipo em etiquetas e um botão
 * "Mais filtros" que abre uma gaveta com cidade, bairro, quartos, preço e área. O que importa fica sempre à vista; o
 * resto, a um toque. O estado é o mesmo da URL (useCatalog), então Comprar, Alugar e Todos usam este mesmo componente.
 */
export function CatalogQuickBar({ facets, total }: { facets: PropertyFacets; total: number }) {
  const { filters, update, replaceAll, isPending } = useCatalog();
  const [open, setOpen] = useState(false);
  const purposeCount = (p: PropertyPurpose) => facets.purposes.find((f) => f.value === p)?.count ?? 0;
  const advancedCount = [filters.city, filters.neighborhood, filters.minBedrooms, filters.minPrice ?? filters.maxPrice, filters.minArea ?? filters.maxArea].filter(
    (v) => v !== undefined && v !== "",
  ).length;
  const anyActive = Object.keys(filters).filter((k) => !["sort", "page"].includes(k)).length > 0;

  return (
    <div className="border border-ink/25 bg-paper">
      <div className="grid gap-3 p-3 sm:gap-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-end">
        <SearchField compact />
        <ChoiceGroup
          layout="joined"
          label="Finalidade"
          className="lg:min-w-[19rem]"
          value={filters.purpose ?? ""}
          onChange={(v) => update({ purpose: (v || undefined) as PropertyPurpose | undefined, minPrice: undefined, maxPrice: undefined })}
          choices={[
            { value: "", label: "Todas" },
            { value: "venda", label: "Comprar", count: purposeCount("venda") },
            { value: "aluguel", label: "Alugar", count: purposeCount("aluguel") },
          ]}
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          className="inline-flex h-[2.9rem] items-center justify-center gap-2 bg-ink px-5 font-semibold text-paper transition-colors hover:bg-accent hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong"
        >
          <FadersHorizontal size={20} aria-hidden />
          Mais filtros
          {advancedCount > 0 && <span className="grid min-w-5 place-items-center bg-accent px-1 font-mono text-xs font-semibold text-ink">{advancedCount}</span>}
        </button>
      </div>

      <div className="flex items-center gap-4 border-t border-ink/15 px-3 py-2.5 sm:px-5 sm:py-3">
        <div className="min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          <ChoiceGroup
            layout="chips"
            label="Tipo de imóvel"
            value={filters.type ?? ""}
            onChange={(v) => update({ type: (v || undefined) as PropertyType | undefined })}
            choices={[
              { value: "", label: "Todos" },
              ...PROPERTY_TYPES.map((t) => ({ value: t, label: TYPE_LABELS[t], count: facets.types.find((f) => f.value === t)?.count ?? 0 })),
            ]}
          />
        </div>
        {anyActive && (
          <button
            type="button"
            onClick={() => replaceAll(filters.sort ? { sort: filters.sort } : {})}
            className="hidden shrink-0 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-accent-strong underline-offset-4 hover:underline sm:inline"
          >
            Limpar tudo
          </button>
        )}
      </div>

      <Sidebar
        visible={open}
        onHide={() => setOpen(false)}
        position="right"
        blockScroll
        role="dialog"
        aria-modal="true"
        aria-label="Mais filtros"
        pt={{ root: { className: "h-full w-[min(26rem,100vw)] border-0 bg-paper text-ink shadow-none" } }}
        content={() => (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-ink/25 bg-ink px-5 py-3 text-paper">
              <span className="font-mono text-xs font-medium uppercase tracking-[0.08em]">Mais filtros</span>
              <button type="button" onClick={() => setOpen(false)} className="inline-flex size-11 items-center justify-center hover:bg-paper/10" aria-label="Fechar filtros">
                <X size={22} aria-hidden />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              <CatalogFilters facets={facets} variant="bare" advancedOnly />
            </div>
            <div className="flex items-center gap-3 border-t border-ink/25 bg-paper px-5 py-3">
              {advancedCount > 0 && (
                <button
                  type="button"
                  onClick={() => replaceAll({ ...(filters.sort ? { sort: filters.sort } : {}), purpose: filters.purpose, type: filters.type, q: filters.q })}
                  className="shrink-0 text-sm font-semibold text-accent-strong underline-offset-4 hover:underline"
                >
                  Limpar
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 bg-accent px-4 py-3.5 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                {isPending ? "Atualizando…" : `Ver ${plural(total, "imóvel", "imóveis")}`}
              </button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
