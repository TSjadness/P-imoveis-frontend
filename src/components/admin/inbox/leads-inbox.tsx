"use client";

import { ChatCircleText, EnvelopeSimple, Phone, Trash, WhatsappLogo } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confirmDialog } from "primereact/confirmdialog";
import { useState, useTransition } from "react";

import { deleteLead, updateLead } from "@/app/admin/(panel)/mensagens/actions";
import { StatusTag } from "@/components/admin/status-tag";
import { ChoiceGroup } from "@/components/forms/choice-group";
import { toast } from "@/components/ui/toast";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/data/types";
import { LEAD_STATUS_LABELS } from "@/lib/labels";
import { buildPhoneLink, buildWhatsAppLink, formatDateTime } from "@/lib/utils";

import { ConfirmHost } from "../confirm-host";
import { DetailDrawer, DetailRow, EmptyDetail, InboxItem, InboxLayout, InboxPagination, InboxToolbar, NotesEditor, usePaged } from "./inbox-parts";
import { KanbanBoard, useViewPreference } from "./kanban-board";

export function LeadsInbox({
  leads,
  brokerName,
  propertyLinks,
  initialSelectedId = null,
}: {
  leads: Lead[];
  brokerName: string;
  propertyLinks: Record<string, string>;
  /** Vem de ?abrir=<id> (links da paleta de comandos). */
  initialSelectedId?: string | null;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"" | LeadStatus>("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [view, setView] = useViewPreference("lf:admin-mensagens-visao");
  const [pending, startTransition] = useTransition();

  const needle = search.trim().toLowerCase();
  const visible = leads.filter(
    (l) => (!filter || l.status === filter) && (!needle || `${l.name} ${l.message} ${l.phone ?? ""} ${l.email ?? ""}`.toLowerCase().includes(needle)),
  );
  const { page, setPage, slice } = usePaged(visible, `${filter}|${needle}`);
  const selected = leads.find((l) => l.id === selectedId) ?? null;

  function change(lead: Lead, status: LeadStatus) {
    startTransition(async () => {
      const result = await updateLead(lead.id, { status });
      if (result.ok) {
        toast.success({ title: `Marcada como “${LEAD_STATUS_LABELS[status]}”` });
        router.refresh();
      } else toast.error({ title: "Não deu certo", description: result.message });
    });
  }

  /** Usado pelo quadro: devolve false se falhar (o cartão volta). */
  async function moveLead(lead: Lead, status: LeadStatus): Promise<boolean> {
    const result = await updateLead(lead.id, { status });
    if (result.ok) {
      toast.success({ title: `Marcada como “${LEAD_STATUS_LABELS[status]}”` });
      router.refresh();
      return true;
    }
    toast.error({ title: "Não deu certo", description: result.message });
    return false;
  }

  function remove(lead: Lead) {
    confirmDialog({
      header: "Excluir mensagem?",
      message: `A mensagem de "${lead.name}" será excluída definitivamente.`,
      acceptLabel: "Excluir",
      rejectLabel: "Cancelar",
      defaultFocus: "reject",
      accept: () =>
        startTransition(async () => {
          const result = await deleteLead(lead.id);
          if (result.ok) {
            toast.success({ title: "Mensagem excluída" });
            setSelectedId(null);
            router.refresh();
          } else toast.error({ title: "Não deu certo", description: result.message });
        }),
    });
  }

  const list = (
    <div className="flex flex-col gap-4">
      <div className="border border-ink/25 bg-paper">
        {visible.length === 0 ? (
          <p className="flex flex-col items-center gap-3 px-6 py-14 text-center text-surface-700">
            <ChatCircleText size={32} weight="duotone" aria-hidden className="text-surface-500" />
            {leads.length === 0 ? "Nenhuma mensagem ainda. Elas chegam pelo formulário de contato do site." : "Nenhuma mensagem com este status."}
          </p>
        ) : (
          <ul aria-label="Mensagens">
            {slice.map((lead) => (
              <InboxItem key={lead.id} selected={lead.id === selectedId} unread={lead.status === "novo"} initial={lead.name} onClick={() => setSelectedId(lead.id)}>
                <span className="flex items-center gap-2">
                  <span className="truncate font-semibold">{lead.name}</span>
                  <StatusTag kind="lead" status={lead.status} className="ml-auto shrink-0" />
                </span>
                <span className="line-clamp-2 text-sm text-surface-700">{lead.message}</span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-surface-600">{formatDateTime(lead.createdAt)}</span>
              </InboxItem>
            ))}
          </ul>
        )}
      </div>
      <InboxPagination total={visible.length} page={page} onPageChange={setPage} label="Paginação das mensagens" />
    </div>
  );

  const detail = selected ? (
    <article key={selected.id} className="flex animate-step-in flex-col gap-6 border border-ink/25 border-t-4 border-t-accent bg-paper p-5 sm:p-7" aria-labelledby="lead-title">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="lead-title" className="text-3xl font-extrabold leading-none tracking-[-0.03em]">
            {selected.name}
          </h2>
          <p className="mt-1 text-sm text-surface-700">Recebida em {formatDateTime(selected.createdAt)}</p>
        </div>
        <StatusTag kind="lead" status={selected.status} />
      </header>

      <div className="flex flex-wrap gap-2">
        {selected.phone && (
          <a
            href={buildWhatsAppLink(selected.phone, `Olá, ${selected.name.split(" ")[0]}! Aqui é ${brokerName}. Recebi sua mensagem pelo site.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-accent px-4 py-2.5 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
          >
            <WhatsappLogo size={20} weight="fill" aria-hidden />
            Responder no WhatsApp
          </a>
        )}
        {selected.phone && (
          <a href={buildPhoneLink(selected.phone)} className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2.5 font-semibold hover:border-ink">
            <Phone size={18} aria-hidden />
            Ligar
          </a>
        )}
        {selected.email && (
          <a
            href={`mailto:${selected.email}?subject=${encodeURIComponent("Sua mensagem pelo site")}`}
            className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2.5 font-semibold hover:border-ink"
          >
            <EnvelopeSimple size={18} aria-hidden />
            E-mail
          </a>
        )}
      </div>

      <blockquote className="whitespace-pre-line border-l-4 border-ink/25 bg-surface-100 px-5 py-4 text-[1rem] leading-relaxed">{selected.message}</blockquote>

      <dl>
        <DetailRow label="Telefone">{selected.phone ?? "—"}</DetailRow>
        <DetailRow label="E-mail">{selected.email ?? "—"}</DetailRow>
        <DetailRow label="Origem">
          {selected.source.propertyId && propertyLinks[selected.source.propertyId] ? (
            <Link href={propertyLinks[selected.source.propertyId]} className="font-semibold text-accent-strong underline underline-offset-2">
              Imóvel {selected.source.propertyCode}
            </Link>
          ) : selected.source.propertyCode ? (
            `Imóvel ${selected.source.propertyCode}`
          ) : (
            `Página ${selected.source.page}`
          )}
        </DetailRow>
        <DetailRow label="Consentimento">{selected.consent ? "Autorizou o contato (LGPD)" : "Não informado"}</DetailRow>
      </dl>

      <ChoiceGroup
        label="Status"
        value={selected.status}
        onChange={(v) => v !== selected.status && change(selected, v as LeadStatus)}
        choices={LEAD_STATUSES.map((s) => ({ value: s, label: LEAD_STATUS_LABELS[s] }))}
      />

      <NotesEditor key={selected.id} id={`lead-${selected.id}`} initial={selected.notes} onSave={(notes) => updateLead(selected.id, { notes })} />

      <div className="border-t border-ink/10 pt-5">
        <button
          type="button"
          disabled={pending}
          onClick={() => remove(selected)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-surface-700 hover:text-accent-strong"
        >
          <Trash size={16} aria-hidden />
          Excluir mensagem
        </button>
      </div>
    </article>
  ) : (
    <EmptyDetail>Selecione uma mensagem para ver os detalhes.</EmptyDetail>
  );

  return (
    <>
      <ConfirmHost />
      <InboxToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Buscar por nome, telefone ou texto"
        view={view}
        onView={setView}
        filters={
          <ChoiceGroup
            layout="chips"
            label="Status"
            value={filter}
            onChange={(v) => setFilter(v as "" | LeadStatus)}
            choices={[
              { value: "", label: "Todas", count: leads.length },
              ...LEAD_STATUSES.map((s) => ({ value: s, label: LEAD_STATUS_LABELS[s], count: leads.filter((l) => l.status === s).length })),
            ]}
          />
        }
      />
      {view === "lista" ? (
        <InboxLayout list={list} detail={detail} hasSelection={Boolean(selected)} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          <KanbanBoard
            label="Mensagens por status"
            items={leads}
            columns={LEAD_STATUSES.map((status) => ({ status, label: LEAD_STATUS_LABELS[status] }))}
            getId={(lead) => lead.id}
            getStatus={(lead) => lead.status}
            getTitle={(lead) => lead.name}
            onMove={moveLead}
            onOpen={(lead) => setSelectedId(lead.id)}
            selectedId={selectedId}
            renderCard={(lead) => (
              <>
                <span className="truncate font-semibold">{lead.name}</span>
                <span className="line-clamp-2 text-sm text-surface-700">{lead.message}</span>
                <span className="text-xs text-surface-600">{formatDateTime(lead.createdAt)}</span>
              </>
            )}
          />
          <DetailDrawer visible={Boolean(selected)} onHide={() => setSelectedId(null)} label="Detalhes da mensagem">
            {detail}
          </DetailDrawer>
        </>
      )}
    </>
  );
}
