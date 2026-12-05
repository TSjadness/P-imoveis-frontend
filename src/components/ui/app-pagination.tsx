"use client";

import { CaretDoubleLeft, CaretDoubleRight, CaretLeft, CaretRight } from "@phosphor-icons/react";
import { Pagination } from "@skeletonlabs/skeleton-react";
import { Fragment, type ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

/** Itens por página em TODAS as listagens paginadas do sistema (site e painel). */
export const PAGE_SIZE = 10;

const ITEM_CLASS =
  "h-10 min-w-10 justify-center border border-transparent bg-transparent px-2 text-sm font-semibold tabular-nums " +
  "text-surface-700 transition-colors hover:border-ink/40 hover:bg-transparent hover:text-ink " +
  "data-[selected]:border-ink data-[selected]:bg-ink data-[selected]:text-paper " +
  "disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";

interface AppPaginationProps {
  total: number;
  page: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  /** Nome acessível da navegação (ex.: "Paginação dos imóveis"). */
  label?: string;
  className?: string;
}

/**
 * Paginação padrão do sistema (Pagination do Skeleton UI). Mostra "11–20 de 34" em mono, os números (com reticências) a
 * partir de `sm` e, no celular, só anterior/próxima com "Página 2 de 4". Não renderiza nada com uma página só.
 */
export function AppPagination({ total, page, onPageChange, pageSize = PAGE_SIZE, label = "Paginação", className }: AppPaginationProps) {
  if (total <= pageSize) return null;
  const totalPages = Math.ceil(total / pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);

  return (
    <div className={cn("flex flex-col items-center justify-between gap-4 sm:flex-row", className)}>
      <p className="font-mono text-xs uppercase tracking-[0.06em] text-surface-700" aria-live="polite">
        <span className="font-semibold text-ink">
          {from}–{to}
        </span>{" "}
        de {total}
        <span className="sm:hidden">
          {" "}
          · pág. {page}/{totalPages}
        </span>
      </p>
      <Pagination
        count={total}
        pageSize={pageSize}
        page={page}
        siblingCount={1}
        translations={{
          rootLabel: label,
          firstTriggerLabel: "Primeira página",
          prevTriggerLabel: "Página anterior",
          nextTriggerLabel: "Próxima página",
          lastTriggerLabel: "Última página",
          itemLabel: ({ page: n, totalPages: t }) => `Página ${n} de ${t}`,
        }}
        onPageChange={(details) => onPageChange(details.page)}
        className="flex flex-wrap items-center justify-center gap-1 border-0 bg-transparent p-0"
      >
        <Pagination.FirstTrigger className={cn(ITEM_CLASS, "max-sm:hidden")}>
          <CaretDoubleLeft size={16} aria-hidden />
        </Pagination.FirstTrigger>
        <Pagination.PrevTrigger className={ITEM_CLASS}>
          <CaretLeft size={16} aria-hidden />
        </Pagination.PrevTrigger>
        <Pagination.Context>
          {(pagination) =>
            pagination.pages.map((item, index) =>
              item.type === "page" ? (
                <Fragment key={item.value}>
                  <Pagination.Item
                    {...item}
                    className={cn(ITEM_CLASS, "max-sm:hidden")}
                    // O Skeleton renderiza <a> sem href (sem papel para leitores de tela): trocamos por <button>.
                    element={(attributes) => (
                      <button {...(attributes as ButtonHTMLAttributes<HTMLButtonElement>)} type="button">
                        {item.value}
                      </button>
                    )}
                  />
                </Fragment>
              ) : (
                <Fragment key={`ellipsis-${index}`}>
                  <Pagination.Ellipsis index={index} className={cn(ITEM_CLASS, "max-sm:hidden")}>
                    &#8230;
                  </Pagination.Ellipsis>
                </Fragment>
              ),
            )
          }
        </Pagination.Context>
        <Pagination.NextTrigger className={ITEM_CLASS}>
          <CaretRight size={16} aria-hidden />
        </Pagination.NextTrigger>
        <Pagination.LastTrigger className={cn(ITEM_CLASS, "max-sm:hidden")}>
          <CaretDoubleRight size={16} aria-hidden />
        </Pagination.LastTrigger>
      </Pagination>
    </div>
  );
}
