"use client";

import { DotsSixVertical } from "@phosphor-icons/react";
import { useState, useSyncExternalStore, type ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface KanbanColumn<S extends string> {
  status: S;
  label: string;
  /** Não aceita cartões soltos nela (ex.: "Convertida", que só acontece pela ação de converter). */
  locked?: boolean;
}

interface KanbanBoardProps<T, S extends string> {
  label: string;
  items: T[];
  columns: KanbanColumn<S>[];
  getId: (item: T) => string;
  getStatus: (item: T) => S;
  getTitle: (item: T) => string;
  /** Pode arrastar/mover este cartão? */
  canMove?: (item: T) => boolean;
  /** Grava a mudança. Devolva `false` se falhar: o cartão volta para a coluna de origem. */
  onMove: (item: T, status: S) => Promise<boolean> | void;
  onOpen: (item: T) => void;
  renderCard: (item: T) => ReactNode;
  selectedId?: string | null;
  emptyText?: string;
}

/**
 * Quadro estilo kanban. Mouse: arrastar o cartão para outra coluna. Teclado e celular (onde o arrastar do HTML não
 * funciona): o seletor "Mover para" de cada cartão. A mudança aparece na hora (otimista) e `onMove` grava no servidor.
 */
export function KanbanBoard<T, S extends string>({
  label,
  items,
  columns,
  getId,
  getStatus,
  getTitle,
  canMove = () => true,
  onMove,
  onOpen,
  renderCard,
  selectedId,
  emptyText = "Solte um cartão aqui",
}: KanbanBoardProps<T, S>) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<S | null>(null);
  // Mudanças ainda não refletidas pelo servidor. Guarda o status de ORIGEM: quando o servidor devolve outro status
  // (o novo, ou qualquer outro), a mudança local é ignorada sozinha, sem precisar limpar.
  const [moved, setMoved] = useState<Record<string, { from: S; to: S }>>({});

  const statusOf = (item: T): S => {
    const pending = moved[getId(item)];
    return pending && getStatus(item) === pending.from ? pending.to : getStatus(item);
  };

  async function move(item: T, to: S) {
    const from = getStatus(item);
    const id = getId(item);
    if (statusOf(item) === to) return;
    setMoved((current) => ({ ...current, [id]: { from, to } }));
    const saved = await onMove(item, to);
    if (saved === false) {
      setMoved((current) => {
        const rest = { ...current };
        delete rest[id];
        return rest;
      });
    }
  }

  return (
    <div role="group" aria-label={label} className="-mx-4 overflow-x-auto px-4 pb-3 [scrollbar-width:thin] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
      <div className="grid auto-cols-[minmax(17rem,1fr)] grid-flow-col gap-4 lg:auto-cols-fr">
        {columns.map((column) => {
          const columnItems = items.filter((item) => statusOf(item) === column.status);
          const droppable = !column.locked && dragging !== null;
          const headingId = `kanban-${label.replace(/\W+/g, "-")}-${column.status}`;
          return (
            <section
              key={column.status}
              aria-labelledby={headingId}
              onDragOver={(event) => {
                if (column.locked || dragging === null) return;
                event.preventDefault();
                setOver(column.status);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver((current) => (current === column.status ? null : current));
              }}
              onDrop={(event) => {
                event.preventDefault();
                const item = items.find((i) => getId(i) === dragging);
                setOver(null);
                setDragging(null);
                if (item && !column.locked) move(item, column.status);
              }}
              className={cn(
                "flex min-h-72 flex-col border bg-surface-50 transition-colors",
                over === column.status ? "border-accent-strong bg-accent-soft/40" : "border-ink/10",
                droppable && over !== column.status && "border-dashed border-surface-400",
              )}
            >
              <h3 id={headingId} className="flex items-center justify-between gap-2 border-b border-ink/10 px-4 py-3 text-sm font-semibold">
                {column.label}
                <span className="rounded-full bg-paper px-2 py-0.5 text-xs tabular-nums text-surface-700">{columnItems.length}</span>
              </h3>
              <ul className="flex flex-1 flex-col gap-3 p-3">
                {columnItems.length === 0 && (
                  <li className="grid flex-1 place-items-center rounded-sm border border-dashed border-surface-300 p-4 text-center text-sm text-surface-600">
                    {column.locked ? "Só pela ação de converter" : emptyText}
                  </li>
                )}
                {columnItems.map((item) => {
                  const id = getId(item);
                  const movable = canMove(item);
                  return (
                    <li
                      key={id}
                      draggable={movable}
                      onDragStart={(event) => {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", id);
                        setDragging(id);
                      }}
                      onDragEnd={() => {
                        setDragging(null);
                        setOver(null);
                      }}
                      className={cn(
                        "group/card relative flex flex-col border bg-paper transition-[opacity,box-shadow,border-color]",
                        selectedId === id ? "border-brand shadow-[0_0_0_1px_var(--brand-primary)]" : "border-ink/10 hover:border-surface-400",
                        dragging === id && "opacity-40",
                        movable && "cursor-grab active:cursor-grabbing",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onOpen(item)}
                        className="flex w-full flex-col gap-1 p-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-strong"
                      >
                        {renderCard(item)}
                      </button>
                      {movable && (
                        <div className="flex items-center gap-2 border-t hairline px-3 py-2">
                          <DotsSixVertical size={16} aria-hidden className="hidden shrink-0 text-surface-500 lg:block" />
                          <label className="sr-only" htmlFor={`${headingId}-${id}`}>
                            Mover {getTitle(item)} para
                          </label>
                          <select
                            id={`${headingId}-${id}`}
                            value={statusOf(item)}
                            onChange={(event) => move(item, event.target.value as S)}
                            className="w-full rounded-sm border border-surface-300 bg-paper px-2 py-1.5 text-sm"
                          >
                            {columns
                              .filter((c) => !c.locked || c.status === statusOf(item))
                              .map((c) => (
                                <option key={c.status} value={c.status}>
                                  {c.label}
                                </option>
                              ))}
                          </select>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}


/** Preferência Lista/Quadro guardada no navegador (padrão: lista). Evita mismatch: o servidor sempre rende "lista". */
export function useViewPreference(key: string): ["lista" | "quadro", (view: "lista" | "quadro") => void] {
  const stored = useSyncExternalStore(
    (listener) => {
      window.addEventListener("storage", listener);
      return () => window.removeEventListener("storage", listener);
    },
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  // O próprio componente que escolhe a visão guarda e re-renderiza por estado local (storage só avisa outras abas).
  const [local, setLocal] = useState<"lista" | "quadro" | null>(null);
  const view = local ?? (stored === "quadro" ? "quadro" : "lista");
  return [
    view,
    (next) => {
      setLocal(next);
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // Sem armazenamento: vale só nesta visita.
      }
    },
  ];
}
