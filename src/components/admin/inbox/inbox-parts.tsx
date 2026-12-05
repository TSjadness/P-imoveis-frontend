"use client";

import { ArrowLeft, FloppyDisk, Kanban, ListBullets, MagnifyingGlass, X } from "@phosphor-icons/react";
import { Sidebar } from "primereact/sidebar";
import { useState, type ReactNode } from "react";

import { AppPagination, PAGE_SIZE } from "@/components/ui/app-pagination";

import { inputClass, labelClass } from "@/components/forms/form-field";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { AdminActionResult } from "@/lib/validation/common";

/** Lista à esquerda + detalhe à direita; no celular, mostra um de cada vez. */
export function InboxLayout({ list, detail, hasSelection, onBack }: { list: ReactNode; detail: ReactNode; hasSelection: boolean; onBack: () => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className={cn("min-w-0 lg:col-span-5 xl:col-span-4", hasSelection && "hidden lg:block")}>{list}</div>
      <div className={cn("min-w-0 lg:sticky lg:top-24 lg:col-span-7 lg:self-start xl:col-span-8", !hasSelection && "hidden lg:block")}>
        {hasSelection && (
          <button type="button" onClick={onBack} className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold lg:hidden">
            <ArrowLeft size={16} aria-hidden />
            Voltar à lista
          </button>
        )}
        {detail}
      </div>
    </div>
  );
}

/** Alternância Lista / Quadro. */
export function ViewToggle({ view, onChange }: { view: "lista" | "quadro"; onChange: (view: "lista" | "quadro") => void }) {
  const options = [
    { value: "lista", label: "Lista", icon: ListBullets },
    { value: "quadro", label: "Quadro", icon: Kanban },
  ] as const;
  return (
    <div role="group" aria-label="Forma de exibição" className="inline-flex border border-ink/25 bg-paper">
      {options.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={view === value}
          onClick={() => onChange(value)}
          className={cn(
            "inline-flex items-center gap-2 px-3.5 py-2 text-sm font-semibold transition-colors",
            view === value ? "bg-ink text-paper" : "text-surface-700 hover:bg-surface-100 hover:text-ink",
          )}
        >
          <Icon size={18} aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}

/** Gaveta à direita com o detalhe de um item (usada na visão em quadro). */
export function DetailDrawer({ visible, onHide, label, children }: { visible: boolean; onHide: () => void; label: string; children: ReactNode }) {
  return (
    <Sidebar
      visible={visible}
      onHide={onHide}
      position="right"
      blockScroll
      role="dialog"
      aria-modal="true"
      aria-label={label}
      pt={{ root: { className: "h-full w-[min(42rem,100vw)] border-0 bg-surface-100 shadow-none" } }}
      content={() => (
        <div className="h-full overflow-y-auto p-4 sm:p-6">
          <button type="button" onClick={onHide} className="mb-4 inline-flex items-center gap-2 text-sm font-semibold hover:text-accent-strong">
            <X size={18} aria-hidden />
            Fechar
          </button>
          {children}
        </div>
      )}
    />
  );
}

export function EmptyDetail({ children }: { children: ReactNode }) {
  return <div className="flex h-full min-h-64 items-center justify-center border border-dashed border-ink/40 p-10 text-center text-surface-700">{children}</div>;
}

/** Barra de ferramentas da caixa: busca, filtros por status (etiquetas com contagem) e alternância Lista/Quadro. */
export function InboxToolbar({
  search,
  onSearch,
  placeholder,
  filters,
  view,
  onView,
}: {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  filters: ReactNode;
  view: "lista" | "quadro";
  onView: (view: "lista" | "quadro") => void;
}) {
  return (
    <div className="mb-5 flex flex-col gap-4 border border-ink/25 bg-paper p-4 md:flex-row md:items-end md:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-4 md:flex-row md:items-end">
        <div className="relative md:w-80">
          <label htmlFor="inbox-search" className="sr-only">
            Buscar
          </label>
          <MagnifyingGlass size={18} aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-surface-600" />
          <input
            id="inbox-search"
            type="search"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder}
            className={cn(inputClass, "py-2.5 pl-10")}
          />
        </div>
        <div className="min-w-0 flex-1">{filters}</div>
      </div>
      <ViewToggle view={view} onChange={onView} />
    </div>
  );
}

/** Pagina uma lista em memória (10 por página) e volta à primeira página quando a chave de filtro muda. */
export function usePaged<T>(items: T[], resetKey: string) {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? Math.min(state.page, Math.max(1, Math.ceil(items.length / PAGE_SIZE))) : 1;
  return {
    page,
    setPage: (next: number) => setState({ page: next, key: resetKey }),
    slice: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}

export { AppPagination as InboxPagination };

/** Item clicável da lista. */
export function InboxItem({
  selected,
  unread,
  onClick,
  initial,
  children,
}: {
  selected: boolean;
  unread?: boolean;
  onClick: () => void;
  /** Letra do "avatar" quadrado à esquerda. */
  initial?: string;
  children: ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "relative flex w-full items-start gap-3 border-b border-ink/10 px-4 py-4 text-left transition-colors duration-200",
          selected ? "bg-ink text-paper [&_.text-surface-600]:text-paper/70 [&_.text-surface-700]:text-paper/80" : "hover:bg-surface-100",
          unread && !selected && "before:absolute before:inset-y-0 before:left-0 before:w-1 before:bg-accent",
        )}
      >
        {initial && (
          <span
            aria-hidden
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-md font-display text-lg font-extrabold uppercase",
              selected ? "bg-accent text-ink" : unread ? "bg-ink text-paper" : "bg-surface-200 text-ink",
            )}
          >
            {initial.replace(/[^p{L}p{N}]/gu, "").slice(0, 1) || "•"}
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-1">{children}</span>
      </button>
    </li>
  );
}

/** Notas internas com salvar explícito. */
export function NotesEditor({ id, initial, onSave }: { id: string; initial: string; onSave: (notes: string) => Promise<AdminActionResult> }) {
  const [notes, setNotes] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const result = await onSave(notes);
    setSaving(false);
    if (result.ok) {
      setSaved(notes);
      toast.success({ title: "Notas salvas" });
    } else toast.error({ title: "Notas não salvas", description: result.message });
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${id}-notes`} className={labelClass}>
        Notas internas
      </label>
      <textarea
        id={`${id}-notes`}
        rows={4}
        value={notes}
        maxLength={4000}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Só você vê. Ex.: ligou dia 12, quer visitar sábado."
        className={cn(inputClass, "resize-y")}
      />
      <div className="flex items-center justify-end gap-3">
        {notes !== saved && <span className="text-sm text-accent-strong">Não salvo</span>}
        <button
          type="button"
          onClick={save}
          disabled={saving || notes === saved}
          className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2 text-sm font-semibold hover:border-ink disabled:opacity-50"
        >
          <FloppyDisk size={16} aria-hidden />
          {saving ? "Salvando…" : "Salvar notas"}
        </button>
      </div>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-3 border-b border-ink/10 py-2.5 text-[0.95rem] last:border-b-0">
      <dt className="text-surface-700">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}
