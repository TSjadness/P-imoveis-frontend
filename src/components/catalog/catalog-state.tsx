"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useOptimistic, useTransition, type ReactNode } from "react";

import type { PropertyFilters } from "@/lib/data/types";
import { toSearchParams } from "@/lib/search-params";
import { cn } from "@/lib/utils";

export type CatalogView = "grade" | "lista";

interface CatalogState {
  /** Filtros otimistas: refletem o clique na hora, antes do servidor responder. */
  filters: PropertyFilters;
  view: CatalogView;
  isPending: boolean;
  /** Mescla mudanças nos filtros (volta para a página 1, salvo se `page` vier junto). */
  update: (changes: Partial<PropertyFilters>) => void;
  replaceAll: (filters: PropertyFilters) => void;
  setView: (view: CatalogView) => void;
}

const CatalogContext = createContext<CatalogState | null>(null);

export function useCatalog(): CatalogState {
  const ctx = use(CatalogContext);
  if (!ctx) throw new Error("useCatalog precisa estar dentro de <CatalogStateProvider>.");
  return ctx;
}

function buildHref(pathname: string, filters: PropertyFilters, view: CatalogView): string {
  const params = toSearchParams(filters);
  if (view === "lista") params.set("visao", "lista");
  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

/** Fonte única do estado do catálogo: a URL. Filtros e resultados leem daqui. */
export function CatalogStateProvider({
  filters,
  view,
  children,
}: {
  filters: PropertyFilters;
  view: CatalogView;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic({ filters, view });

  function navigate(nextFilters: PropertyFilters, nextView: CatalogView, scroll = false) {
    startTransition(() => {
      setOptimistic({ filters: nextFilters, view: nextView });
      router.replace(buildHref(pathname, nextFilters, nextView), { scroll });
    });
  }

  const value: CatalogState = {
    filters: optimistic.filters,
    view: optimistic.view,
    isPending,
    update: (changes) => {
      const next: PropertyFilters = { ...optimistic.filters, page: undefined, ...changes };
      for (const key of Object.keys(next) as (keyof PropertyFilters)[]) {
        if (next[key] === undefined || next[key] === "") delete next[key];
      }
      navigate(next, optimistic.view, "page" in changes);
    },
    replaceAll: (next) => navigate(next, optimistic.view),
    setView: (nextView) => navigate(optimistic.filters, nextView),
  };

  return <CatalogContext value={value}>{children}</CatalogContext>;
}

/** Esmaece os resultados enquanto a nova busca carrega. */
export function CatalogPendingArea({ children, className }: { children: ReactNode; className?: string }) {
  const { isPending } = useCatalog();
  return (
    <div className={cn("transition-opacity duration-200", isPending && "opacity-50", className)} aria-busy={isPending}>
      {children}
    </div>
  );
}
