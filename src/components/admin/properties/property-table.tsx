"use client";

import {
  CheckCircle,
  Copy,
  Eye,
  EyeSlash,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Star,
  Trash,
  type Icon,
} from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Column } from "primereact/column";
import { confirmDialog } from "primereact/confirmdialog";
import { DataTable } from "primereact/datatable";
import { useMemo, useState, useTransition } from "react";

import {
  deleteProperty,
  duplicateProperty,
  setFeatured,
  setPublished,
  setStatus,
} from "@/app/admin/(panel)/imoveis/actions";
import { StatusTag } from "@/components/admin/status-tag";
import { AppPagination, PAGE_SIZE } from "@/components/ui/app-pagination";
import { FieldSelect } from "@/components/forms/field-select";
import { inputClass } from "@/components/forms/form-field";
import { toast } from "@/components/ui/toast";
import { PROPERTY_PURPOSES, PROPERTY_STATUSES, type Property } from "@/lib/data/types";
import { PURPOSE_BADGES, STATUS_LABELS, TYPE_LABELS } from "@/lib/labels";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import type { AdminActionResult } from "@/lib/validation/common";

import { ConfirmHost } from "../confirm-host";

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

function RowAction({
  icon: IconCmp,
  label,
  onClick,
  active,
  danger,
  disabled,
}: {
  icon: Icon;
  label: string;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 items-center justify-center border border-transparent transition-colors disabled:opacity-40",
        danger ? "text-surface-700 hover:border-accent-strong hover:bg-accent/10 hover:text-accent-strong" : "text-surface-700 hover:border-ink hover:bg-surface-100 hover:text-ink",
        active && "text-accent-strong",
      )}
    >
      <IconCmp size={18} weight={active ? "fill" : "regular"} aria-hidden />
    </button>
  );
}

export function PropertyTable({ properties }: { properties: Property[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [status, setStatusFilter] = useState("");
  const [purpose, setPurpose] = useState("");
  const [visibility, setVisibility] = useState("");
  const [pageState, setPageState] = useState({ page: 1, key: "" });

  const rows = useMemo(() => {
    const q = normalize(query.trim());
    return properties.filter((p) => {
      if (status && p.status !== status) return false;
      if (purpose && p.purpose !== purpose) return false;
      if (visibility === "publicados" && !p.published) return false;
      if (visibility === "rascunhos" && p.published) return false;
      if (visibility === "destaque" && !p.featured) return false;
      if (!q) return true;
      return normalize(`${p.code} ${p.title} ${p.neighborhood} ${p.city} ${TYPE_LABELS[p.type]}`).includes(q);
    });
  }, [properties, query, status, purpose, visibility]);

  const filterKey = `${query}|${status}|${purpose}|${visibility}`;
  const lastPage = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = pageState.key === filterKey ? Math.min(pageState.page, lastPage) : 1;
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function run(action: () => Promise<AdminActionResult>, success: string, after?: (result: AdminActionResult) => void) {
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success({ title: success });
        after?.(result);
      } else {
        toast.error({ title: "Não deu certo", description: result.message });
      }
    });
  }

  function confirmDelete(p: Property) {
    confirmDialog({
      header: "Excluir imóvel?",
      message: `"${p.title}" (${p.code}) será excluído, junto com as fotos enviadas que não forem usadas em outro lugar. Isso não pode ser desfeito.`,
      acceptLabel: "Excluir",
      rejectLabel: "Cancelar",
      defaultFocus: "reject",
      accept: () => run(() => deleteProperty(p.id), "Imóvel excluído"),
    });
  }

  const closedStatus = (p: Property) => (p.purpose === "venda" ? "vendido" : "alugado");

  return (
    <div className="flex flex-col gap-6">
      <ConfirmHost />

      <div className="flex flex-col gap-4 border border-ink/25 bg-paper p-4 sm:p-5">
        <div role="radiogroup" aria-label="Exibição" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none]">
          {[
            { value: "", label: "Todos", count: properties.length },
            { value: "publicados", label: "Publicados", count: properties.filter((p) => p.published).length },
            { value: "rascunhos", label: "Rascunhos", count: properties.filter((p) => !p.published).length },
            { value: "destaque", label: "Em destaque", count: properties.filter((p) => p.featured).length },
          ].map((tab) => (
            <button
              key={tab.value || "todos"}
              type="button"
              role="radio"
              aria-checked={visibility === tab.value}
              onClick={() => setVisibility(tab.value)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 border px-3.5 py-2 text-sm font-semibold transition-colors",
                visibility === tab.value ? "border-ink/25 bg-ink text-paper" : "border-surface-500 bg-paper hover:border-ink hover:bg-surface-100",
              )}
            >
              {tab.label}
              <span className="font-mono text-xs opacity-70">{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_11rem_11rem] md:items-end">
          <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor="property-search" className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
              Buscar
            </label>
            <div className="relative">
              <MagnifyingGlass size={18} aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-surface-600" />
              <input
                id="property-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Código, título, bairro ou cidade"
                className={cn(inputClass, "py-2.5 pl-10")}
              />
            </div>
          </div>
          <FieldSelect
            label="Status"
            size="normal"
            value={status}
            onChange={setStatusFilter}
            placeholder="Todos"
            options={PROPERTY_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s], count: properties.filter((p) => p.status === s).length }))}
          />
          <FieldSelect
            label="Finalidade"
            size="normal"
            value={purpose}
            onChange={setPurpose}
            placeholder="Todas"
            options={PROPERTY_PURPOSES.map((s) => ({ value: s, label: PURPOSE_BADGES[s] }))}
          />
        </div>
      </div>

      <p className="font-mono text-xs uppercase tracking-[0.06em] text-surface-700" aria-live="polite">
        {rows.length === properties.length ? "" : `${rows.length} de `}
        {properties.length} {properties.length === 1 ? "imóvel" : "imóveis"}
      </p>

      {/* Celular: um cartão por imóvel, com as mesmas ações */}
      <ul aria-label="Imóveis" className={cn("flex flex-col gap-3 transition-opacity md:hidden", pending && "opacity-70")}>
        {pageRows.length === 0 && (
          <li className="border border-dashed border-ink/40 p-8 text-center text-surface-700">
            {properties.length === 0 ? "Nenhum imóvel cadastrado ainda." : "Nenhum imóvel encontrado com esses filtros."}
          </li>
        )}
        {pageRows.map((p) => {
          const closed = p.status === "vendido" || p.status === "alugado";
          return (
            <li key={p.id} className="border border-ink/25 bg-paper">
              <div className="flex gap-3 p-3">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden bg-surface-200">
                  {p.media[0] && <Image src={p.media[0].url} alt="" fill sizes="96px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/imoveis/${p.id}`} className="block truncate font-semibold hover:text-accent-strong">
                    {p.title}
                  </Link>
                  <p className="mt-0.5 truncate font-mono text-[0.7rem] uppercase tracking-[0.04em] text-surface-700">
                    {p.code} · {TYPE_LABELS[p.type]} · {p.neighborhood}
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold tabular-nums">
                    {formatCurrency(p.price)}
                    {p.purpose === "aluguel" && <span className="font-normal text-surface-700">/mês</span>}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <StatusTag kind="property" status={p.status} />
                    {!p.published && <span className="border border-dashed border-ink/50 px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase">Rascunho</span>}
                    {p.featured && <Star size={16} weight="fill" aria-label="Em destaque" className="text-accent-strong" />}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-ink/15 px-2 py-1">
                <Link href={`/admin/imoveis/${p.id}`} className="inline-flex h-9 items-center gap-1.5 px-2 text-sm font-semibold hover:text-accent-strong">
                  <PencilSimple size={16} aria-hidden />
                  Editar
                </Link>
                <div className="flex">
                  <RowAction icon={p.published ? EyeSlash : Eye} label={p.published ? "Despublicar" : "Publicar"} disabled={pending} onClick={() => run(() => setPublished(p.id, !p.published), p.published ? "Imóvel despublicado" : "Imóvel publicado")} />
                  <RowAction icon={Star} label={p.featured ? "Tirar do destaque" : "Destacar na Home"} active={p.featured} disabled={pending} onClick={() => run(() => setFeatured(p.id, !p.featured), p.featured ? "Destaque removido" : "Imóvel destacado")} />
                  <RowAction icon={CheckCircle} label={closed ? "Marcar como disponível" : `Marcar como ${STATUS_LABELS[closedStatus(p)].toLowerCase()}`} active={closed} disabled={pending} onClick={() => run(() => setStatus(p.id, closed ? "disponivel" : closedStatus(p)), closed ? "Imóvel disponível de novo" : `Marcado como ${STATUS_LABELS[closedStatus(p)].toLowerCase()}`)} />
                  <RowAction icon={Copy} label="Duplicar" disabled={pending} onClick={() => run(() => duplicateProperty(p.id), "Cópia criada como rascunho", (r) => r.ok && r.id && router.push(`/admin/imoveis/${r.id}`))} />
                  <RowAction icon={Trash} label="Excluir" danger disabled={pending} onClick={() => confirmDelete(p)} />
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className={cn("hidden overflow-hidden border border-ink/25 bg-paper transition-opacity md:block", pending && "opacity-70")}>
        <DataTable
          value={pageRows}
          dataKey="id"
          sortMode="single"
          removableSort
          rowHover
          tableStyle={{ minWidth: "46rem" }}
          emptyMessage={
            <div className="flex flex-col items-center gap-3 py-12 text-center text-surface-700">
              {properties.length === 0
                ? "Nenhum imóvel cadastrado ainda. Comece pelo primeiro anúncio."
                : "Nenhum imóvel encontrado com esses filtros."}
              <Link href="/admin/imoveis/novo" className="inline-flex items-center gap-2 font-semibold text-accent-strong">
                <Plus size={16} aria-hidden />
                Cadastrar imóvel
              </Link>
            </div>
          }
        >
          <Column
            header="Foto"
            headerClassName="w-24"
            body={(p: Property) => (
              <div className="relative h-12 w-16 overflow-hidden bg-surface-200">
                {p.media[0] && <Image src={p.media[0].url} alt="" fill sizes="64px" className="object-cover" />}
              </div>
            )}
          />
          <Column
            field="title"
            header="Imóvel"
            style={{ minWidth: "18rem" }}
            sortable
            body={(p: Property) => (
              <div className="min-w-0">
                <Link href={`/admin/imoveis/${p.id}`} className="font-semibold hover:text-accent-strong">
                  {p.title}
                </Link>
                <p className="mt-0.5 text-xs text-surface-600">
                  {p.code} · {TYPE_LABELS[p.type]} · {p.neighborhood}, {p.city}
                </p>
              </div>
            )}
          />
          <Column
            field="price"
            header="Preço"
            sortable
            body={(p: Property) => (
              <span className="whitespace-nowrap font-mono font-semibold tabular-nums">
                {formatCurrency(p.price)}
                {p.purpose === "aluguel" && <span className="text-surface-600">/mês</span>}
                <span className="block text-xs text-surface-600">{PURPOSE_BADGES[p.purpose]}</span>
              </span>
            )}
          />
          <Column
            field="status"
            header="Situação"
            sortable
            body={(p: Property) => (
              <div className="flex flex-wrap items-center gap-1.5">
                <StatusTag kind="property" status={p.status} />
                {!p.published && (
                  <span className="border border-dashed border-ink/50 px-2 py-0.5 font-mono text-[0.68rem] font-semibold uppercase text-surface-700">
                    Rascunho
                  </span>
                )}
                {p.featured && <Star size={16} weight="fill" aria-label="Em destaque" className="text-accent-strong" />}
              </div>
            )}
          />
          <Column
            field="updatedAt"
            header="Atualizado"
            headerClassName="max-2xl:hidden"
            bodyClassName="max-2xl:hidden"
            sortable
            body={(p: Property) => <span className="whitespace-nowrap text-sm text-surface-700">{formatDateTime(p.updatedAt)}</span>}
          />
          <Column
            header={<span className="sr-only">Ações</span>}
            body={(p: Property) => {
              const closed = p.status === "vendido" || p.status === "alugado";
              return (
                <div className="flex items-center justify-end gap-0.5">
                  <Link
                    href={`/admin/imoveis/${p.id}`}
                    aria-label={`Editar ${p.code}`}
                    title="Editar"
                    className="inline-flex size-9 items-center justify-center border border-transparent text-surface-700 transition-colors hover:border-ink hover:bg-surface-100 hover:text-ink"
                  >
                    <PencilSimple size={18} aria-hidden />
                  </Link>
                  <RowAction
                    icon={p.published ? EyeSlash : Eye}
                    label={p.published ? "Despublicar" : "Publicar"}
                    disabled={pending}
                    onClick={() => run(() => setPublished(p.id, !p.published), p.published ? "Imóvel despublicado" : "Imóvel publicado")}
                  />
                  <RowAction
                    icon={Star}
                    label={p.featured ? "Tirar do destaque" : "Destacar na Home"}
                    active={p.featured}
                    disabled={pending}
                    onClick={() => run(() => setFeatured(p.id, !p.featured), p.featured ? "Destaque removido" : "Imóvel destacado")}
                  />
                  <RowAction
                    icon={CheckCircle}
                    label={closed ? "Marcar como disponível" : `Marcar como ${STATUS_LABELS[closedStatus(p)].toLowerCase()}`}
                    active={closed}
                    disabled={pending}
                    onClick={() =>
                      run(
                        () => setStatus(p.id, closed ? "disponivel" : closedStatus(p)),
                        closed ? "Imóvel disponível de novo" : `Marcado como ${STATUS_LABELS[closedStatus(p)].toLowerCase()}`,
                      )
                    }
                  />
                  <RowAction
                    icon={Copy}
                    label="Duplicar"
                    disabled={pending}
                    onClick={() => run(() => duplicateProperty(p.id), "Cópia criada como rascunho", (r) => r.ok && r.id && router.push(`/admin/imoveis/${r.id}`))}
                  />
                  <RowAction icon={Trash} label="Excluir" danger disabled={pending} onClick={() => confirmDelete(p)} />
                </div>
              );
            }}
          />
        </DataTable>
      </div>

      <AppPagination
        total={rows.length}
        page={page}
        onPageChange={(next) => setPageState({ page: next, key: filterKey })}
        label="Paginação dos imóveis"
        className="border-t border-ink/15 pt-5"
      />
    </div>
  );
}
