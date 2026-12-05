"use client";

import { ArrowRight, EnvelopeSimple, HouseLine, LockSimple, Phone, Trash, Tray, WhatsappLogo } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confirmDialog } from "primereact/confirmdialog";
import { useState, useTransition } from "react";

import { convertCaptureToProperty, deleteCapture, updateCapture } from "@/app/admin/(panel)/captacoes/actions";
import { StatusTag } from "@/components/admin/status-tag";
import { ChoiceGroup } from "@/components/forms/choice-group";
import { toast } from "@/components/ui/toast";
import { CAPTURE_STATUSES, type CaptureProposal, type CaptureStatus } from "@/lib/data/types";
import { CAPTURE_STATUS_LABELS, PURPOSE_BADGES, TYPE_LABELS } from "@/lib/labels";
import { buildPhoneLink, buildWhatsAppLink, formatArea, formatCurrency, formatDateTime, plural } from "@/lib/utils";

import { ConfirmHost } from "../confirm-host";
import { DetailDrawer, DetailRow, EmptyDetail, InboxItem, InboxLayout, InboxPagination, InboxToolbar, NotesEditor, usePaged } from "./inbox-parts";
import { KanbanBoard, useViewPreference } from "./kanban-board";

const priceLabel = (c: CaptureProposal) => (c.property.expectedPrice === null ? "A combinar" : formatCurrency(c.property.expectedPrice));

export function CapturesInbox({
  captures,
  brokerName,
  existingProperties,
  initialSelectedId = null,
}: {
  captures: CaptureProposal[];
  brokerName: string;
  existingProperties: string[];
  /** Vem de ?abrir=<id> (links da paleta de comandos). */
  initialSelectedId?: string | null;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<"" | CaptureStatus>("");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [view, setView] = useViewPreference("lf:admin-captacoes-visao");
  const [pending, startTransition] = useTransition();
  const propertyExists = new Set(existingProperties);

  const needle = search.trim().toLowerCase();
  const visible = captures.filter(
    (c) =>
      (!filter || c.status === filter) &&
      (!needle || `${c.owner.name} ${c.owner.phone} ${c.property.neighborhood} ${c.property.city} ${TYPE_LABELS[c.property.type]}`.toLowerCase().includes(needle)),
  );
  const { page, setPage, slice } = usePaged(visible, `${filter}|${needle}`);
  const selected = captures.find((c) => c.id === selectedId) ?? null;

  function change(c: CaptureProposal, status: CaptureStatus) {
    startTransition(async () => {
      const result = await updateCapture(c.id, { status });
      if (result.ok) {
        toast.success({ title: `Marcada como “${CAPTURE_STATUS_LABELS[status]}”` });
        router.refresh();
      } else toast.error({ title: "Não deu certo", description: result.message });
    });
  }

  /** Usado pelo quadro: devolve false se falhar (o cartão volta). */
  async function moveCapture(c: CaptureProposal, status: CaptureStatus): Promise<boolean> {
    const result = await updateCapture(c.id, { status });
    if (result.ok) {
      toast.success({ title: `Marcada como “${CAPTURE_STATUS_LABELS[status]}”` });
      router.refresh();
      return true;
    }
    toast.error({ title: "Não deu certo", description: result.message });
    return false;
  }

  function convert(c: CaptureProposal) {
    confirmDialog({
      header: "Criar imóvel a partir desta proposta?",
      message: "Será criado um rascunho (não publicado) com os dados e as fotos enviados. Você revisa o texto e o preço e publica quando quiser.",
      acceptLabel: "Criar rascunho",
      rejectLabel: "Cancelar",
      accept: () =>
        startTransition(async () => {
          const result = await convertCaptureToProperty(c.id);
          if (result.ok && result.id) {
            toast.success({ title: "Rascunho criado", description: "Revise e publique quando estiver pronto." });
            router.push(`/admin/imoveis/${result.id}`);
          } else if (!result.ok) toast.error({ title: "Não deu certo", description: result.message });
        }),
    });
  }

  function remove(c: CaptureProposal) {
    confirmDialog({
      header: "Excluir captação?",
      message: `A proposta de "${c.owner.name}" e as fotos dela serão excluídas (fotos usadas num imóvel são mantidas).`,
      acceptLabel: "Excluir",
      rejectLabel: "Cancelar",
      defaultFocus: "reject",
      accept: () =>
        startTransition(async () => {
          const result = await deleteCapture(c.id);
          if (result.ok) {
            toast.success({ title: "Captação excluída" });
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
            <Tray size={32} weight="duotone" aria-hidden className="text-surface-500" />
            {captures.length === 0 ? "Nenhuma proposta ainda. Elas chegam pelo formulário Anuncie." : "Nenhuma captação com este status."}
          </p>
        ) : (
          <ul aria-label="Captações">
            {slice.map((c) => (
              <InboxItem key={c.id} selected={c.id === selectedId} unread={c.status === "nova"} initial={c.owner.name} onClick={() => setSelectedId(c.id)}>
                <span className="flex items-center gap-2">
                  <span className="truncate font-semibold">
                    {TYPE_LABELS[c.property.type]} · {c.property.neighborhood}
                  </span>
                  <StatusTag kind="capture" status={c.status} className="ml-auto shrink-0" />
                </span>
                <span className="text-sm text-surface-700">
                  {PURPOSE_BADGES[c.property.purpose]} · {priceLabel(c)} · {c.property.city}
                </span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.04em] text-surface-600">
                  {c.owner.name} · {formatDateTime(c.createdAt)}
                </span>
              </InboxItem>
            ))}
          </ul>
        )}
      </div>
      <InboxPagination total={visible.length} page={page} onPageChange={setPage} label="Paginação das captações" />
    </div>
  );

  const converted = selected?.convertedPropertyId && propertyExists.has(selected.convertedPropertyId) ? selected.convertedPropertyId : null;
  const p = selected?.property;

  const detail =
    selected && p ? (
      <article key={selected.id} className="flex animate-step-in flex-col gap-6 border border-ink/25 border-t-4 border-t-accent bg-paper p-5 sm:p-7" aria-labelledby="capture-title">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="capture-title" className="text-3xl font-extrabold leading-[1.02] tracking-[-0.03em]">
              {TYPE_LABELS[p.type]} para {p.purpose === "venda" ? "vender" : "alugar"} em {p.neighborhood}
            </h2>
            <p className="mt-1 text-sm text-surface-700">Recebida em {formatDateTime(selected.createdAt)}</p>
          </div>
          <StatusTag kind="capture" status={selected.status} />
        </header>

        {converted ? (
          <Link
            href={`/admin/imoveis/${converted}`}
            className="group flex items-center gap-3 border border-ink/25 bg-ipe px-5 py-4 font-semibold text-ink"
          >
            <HouseLine size={22} aria-hidden />
            Já convertida: abrir o imóvel
            <ArrowRight size={18} aria-hidden className="ml-auto transition-transform group-hover:translate-x-1" />
          </Link>
        ) : (
          <button
            type="button"
            disabled={pending}
            onClick={() => convert(selected)}
            className="inline-flex items-center justify-center gap-2 bg-accent px-5 py-3.5 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:opacity-70"
          >
            <HouseLine size={20} aria-hidden />
            Converter em imóvel (rascunho)
          </button>
        )}

        <section aria-labelledby="capture-owner">
          <h3 id="capture-owner" className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-strong">
            Proprietário
          </h3>
          <dl className="mt-2">
            <DetailRow label="Nome">{selected.owner.name}</DetailRow>
            <DetailRow label="Relação">{selected.owner.relation === "proprietario" ? "Proprietário(a)" : "Representante"}</DetailRow>
            <DetailRow label="Telefone">{selected.owner.phone}</DetailRow>
            <DetailRow label="E-mail">{selected.owner.email ?? "—"}</DetailRow>
            <DetailRow label="Consentimentos">
              {selected.consents.contact && selected.consents.dataProcessing ? "Contato e tratamento de dados autorizados" : "Incompletos"}
            </DetailRow>
          </dl>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={buildWhatsAppLink(
                selected.owner.phone,
                `Olá, ${selected.owner.name.split(" ")[0]}! Aqui é ${brokerName}. Recebi pelo site os dados do seu imóvel em ${p.neighborhood}.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2.5 font-semibold hover:border-ink"
            >
              <WhatsappLogo size={18} weight="fill" aria-hidden />
              WhatsApp
            </a>
            <a href={buildPhoneLink(selected.owner.phone)} className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2.5 font-semibold hover:border-ink">
              <Phone size={18} aria-hidden />
              Ligar
            </a>
            {selected.owner.email && (
              <a href={`mailto:${selected.owner.email}`} className="inline-flex items-center gap-2 border border-surface-300 px-4 py-2.5 font-semibold hover:border-ink">
                <EnvelopeSimple size={18} aria-hidden />
                E-mail
              </a>
            )}
          </div>
        </section>

        <section aria-labelledby="capture-property">
          <h3 id="capture-property" className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-strong">
            Imóvel
          </h3>
          <dl className="mt-2">
            <DetailRow label="Local">
              {p.neighborhood}, {p.city}
            </DetailRow>
            <DetailRow label="Endereço">
              {p.address ? (
                <span className="inline-flex items-center gap-1.5">
                  <LockSimple size={14} aria-label="Privado" className="text-surface-600" />
                  {p.address}
                </span>
              ) : (
                "Não informado"
              )}
            </DetailRow>
            <DetailRow label="Valor pretendido">{priceLabel(selected)}</DetailRow>
            <DetailRow label="Áreas">
              {[p.areaBuilt && `${formatArea(p.areaBuilt)} construídos`, p.areaLand && `${formatArea(p.areaLand)} de terreno`].filter(Boolean).join(" · ") || "—"}
            </DetailRow>
            <DetailRow label="Cômodos">
              {[
                p.bedrooms !== undefined && plural(p.bedrooms, "quarto", "quartos"),
                p.bathrooms !== undefined && plural(p.bathrooms, "banheiro", "banheiros"),
                p.parking !== undefined && plural(p.parking, "vaga", "vagas"),
              ]
                .filter(Boolean)
                .join(" · ") || "—"}
            </DetailRow>
          </dl>
          <p className="mt-4 whitespace-pre-line border-l-4 border-ink/25 bg-surface-100 px-5 py-4 leading-relaxed">{p.description}</p>
        </section>

        <section aria-labelledby="capture-photos">
          <h3 id="capture-photos" className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent-strong">
            Fotos ({selected.photos.length})
          </h3>
          {selected.photos.length === 0 ? (
            <p className="mt-2 text-surface-700">Nenhuma foto enviada.</p>
          ) : (
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {selected.photos.map((photo, i) => (
                <li key={photo.id}>
                  <a href={photo.url} target="_blank" rel="noopener noreferrer" className="relative block aspect-[4/3] overflow-hidden bg-surface-200" aria-label={`Abrir foto ${i + 1} em tamanho real`}>
                    <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 1024px) 14rem, 45vw" className="object-cover transition-transform hover:scale-105" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <ChoiceGroup
          label="Status"
          value={selected.status}
          onChange={(v) => v !== selected.status && change(selected, v as CaptureStatus)}
          choices={CAPTURE_STATUSES.map((s) => ({ value: s, label: CAPTURE_STATUS_LABELS[s] }))}
        />

        <NotesEditor key={selected.id} id={`capture-${selected.id}`} initial={selected.notes} onSave={(notes) => updateCapture(selected.id, { notes })} />

        <div className="border-t border-ink/10 pt-5">
          <button
            type="button"
            disabled={pending}
            onClick={() => remove(selected)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-surface-700 hover:text-accent-strong"
          >
            <Trash size={16} aria-hidden />
            Excluir captação
          </button>
        </div>
      </article>
    ) : (
      <EmptyDetail>Selecione uma proposta para ver os detalhes.</EmptyDetail>
    );

  return (
    <>
      <ConfirmHost />
      <InboxToolbar
        search={search}
        onSearch={setSearch}
        placeholder="Buscar por nome, bairro ou tipo"
        view={view}
        onView={setView}
        filters={
          <ChoiceGroup
            layout="chips"
            label="Status"
            value={filter}
            onChange={(v) => setFilter(v as "" | CaptureStatus)}
            choices={[
              { value: "", label: "Todas", count: captures.length },
              ...CAPTURE_STATUSES.map((s) => ({ value: s, label: CAPTURE_STATUS_LABELS[s], count: captures.filter((c) => c.status === s).length })),
            ]}
          />
        }
      />
      {view === "lista" ? (
        <InboxLayout list={list} detail={detail} hasSelection={Boolean(selected)} onBack={() => setSelectedId(null)} />
      ) : (
        <>
          <KanbanBoard
            label="Captações por status"
            items={captures}
            columns={CAPTURE_STATUSES.map((status) => ({ status, label: CAPTURE_STATUS_LABELS[status], locked: status === "convertida" }))}
            getId={(c) => c.id}
            getStatus={(c) => c.status}
            getTitle={(c) => c.owner.name}
            canMove={(c) => c.status !== "convertida"}
            onMove={moveCapture}
            onOpen={(c) => setSelectedId(c.id)}
            selectedId={selectedId}
            renderCard={(c) => (
              <>
                <span className="truncate font-semibold">
                  {TYPE_LABELS[c.property.type]} · {c.property.neighborhood}
                </span>
                <span className="text-sm text-surface-700">
                  {PURPOSE_BADGES[c.property.purpose]} · {priceLabel(c)}
                </span>
                <span className="text-xs text-surface-600">
                  {c.owner.name} · {formatDateTime(c.createdAt)}
                </span>
              </>
            )}
          />
          <DetailDrawer visible={Boolean(selected)} onHide={() => setSelectedId(null)} label="Detalhes da captação">
            {detail}
          </DetailDrawer>
        </>
      )}
    </>
  );
}
