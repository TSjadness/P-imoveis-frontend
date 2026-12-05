"use client";

import { AppPagination } from "@/components/ui/app-pagination";

import { useCatalog } from "./catalog-state";

/** Paginação do catálogo: usa o componente padrão do sistema e rola para o topo dos resultados ao trocar de página. */
export function CatalogPagination({ total, pageSize, page }: { total: number; pageSize: number; page: number }) {
  const { update } = useCatalog();
  if (total <= pageSize) return null;
  return (
    <AppPagination
      className="mt-14 border-t border-ink/15 pt-8"
      label="Paginação dos imóveis"
      total={total}
      pageSize={pageSize}
      page={page}
      onPageChange={(next) => {
        update({ page: next > 1 ? next : undefined });
        document.getElementById("resultados")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    />
  );
}
