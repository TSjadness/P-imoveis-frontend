import { ArrowRight, ArrowSquareOut, ChatCircleText, Images, PaintBrush, Plus, Tray } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ActivityChart, PropertyStatusChart } from "@/components/admin/dashboard-charts";
import { StatusTag } from "@/components/admin/status-tag";
import { Skeleton } from "@/components/ui/skeleton";
import { buildActivity, countByStatus } from "@/lib/admin/dashboard-stats";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import type { CaptureProposal, Lead } from "@/lib/data/types";
import { PURPOSE_BADGES, TYPE_LABELS } from "@/lib/labels";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Painel" };

export default function DashboardPage() {
  return (
    <PageTransition>
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard />
    </Suspense>
    </PageTransition>
  );
}

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Recife" }).format(new Date()));
  return hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
}

function excerpt(text: string, max = 90): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

async function Dashboard() {
  const session = await requireSession();
  const data = getData();
  const [properties, leads, captures] = await Promise.all([data.properties.listAll(), data.leads.list(), data.captures.list()]);

  const published = properties.filter((p) => p.published);
  const kpis = [
    { label: "Imóveis publicados", value: published.length, detail: `${properties.length - published.length} em rascunho`, href: "/admin/imoveis" },
    { label: "Em destaque", value: published.filter((p) => p.featured).length, detail: "aparecem na Home", href: "/admin/imoveis" },
    {
      label: "Vendidos / alugados",
      value: properties.filter((p) => p.status === "vendido" || p.status === "alugado").length,
      detail: `${properties.filter((p) => p.status === "reservado").length} reservados`,
      href: "/admin/imoveis",
    },
    {
      label: "Mensagens novas",
      value: leads.filter((l) => l.status === "novo").length,
      detail: `${leads.length} no total`,
      href: "/admin/mensagens",
      highlight: true,
    },
    {
      label: "Captações novas",
      value: captures.filter((c) => c.status === "nova").length,
      detail: `${captures.length} no total`,
      href: "/admin/captacoes",
      highlight: true,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong">Painel</p>
          <h1 className="mt-2 text-[clamp(2rem,4vw,3rem)] font-normal leading-tight">
            {greeting()}, {session.name.split(" ")[0]}
          </h1>
        </div>
        <Link
          href="/admin/imoveis/novo"
          className="inline-flex items-center justify-center gap-2 self-start bg-brand px-5 py-3 font-semibold text-paper transition-colors hover:bg-primary-emphasis md:self-auto"
        >
          <Plus size={20} weight="bold" aria-hidden />
          Novo imóvel
        </Link>
      </header>

      {/* KPIs: faixa de números com fios finos (não cards idênticos) */}
      <section aria-label="Indicadores" className="mt-8 border border-ink/10 bg-ink/10">
        <dl className="grid grid-cols-2 gap-px md:grid-cols-3 xl:grid-cols-5">
          {kpis.map((k) => (
            <div key={k.label} className="bg-paper last:col-span-2 xl:last:col-span-1">
              <Link href={k.href} className="group flex h-full flex-col-reverse p-5 transition-colors hover:bg-surface-50 sm:p-6">
                <dt className="mt-1 text-sm text-surface-700">
                  {k.label}
                  <span className="block text-xs text-surface-600">{k.detail}</span>
                </dt>
                <dd
                  className={cn(
                    "font-display text-[clamp(2.5rem,4vw,3.5rem)] leading-none tabular-nums",
                    k.highlight && k.value > 0 ? "text-accent-strong" : "text-brand",
                  )}
                >
                  {k.value}
                </dd>
              </Link>
            </div>
          ))}
        </dl>
      </section>

      {/* Gráficos: o movimento dos últimos 30 dias e a situação do catálogo. */}
      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <ActivityChart days={buildActivity(leads, captures)} className="xl:col-span-8" />
        <PropertyStatusChart rows={countByStatus(properties)} className="xl:col-span-4" />
      </div>

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <RecentLeads leads={leads.slice(0, 5)} className="xl:col-span-7" />
        <div className="flex flex-col gap-8 xl:col-span-5">
          <RecentCaptures captures={captures.slice(0, 4)} />
          <Shortcuts />
        </div>
      </div>
    </div>
  );
}

function PanelSection({
  id,
  title,
  href,
  linkLabel,
  className,
  children,
}: {
  id: string;
  title: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={cn("border border-ink/10 bg-paper", className)}>
      <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-5 py-4 sm:px-6">
        <h2 id={id} className="text-xl font-normal">
          {title}
        </h2>
        {href && (
          <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong">
            {linkLabel}
            <ArrowRight size={16} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function EmptyRow({ icon: Icon, text }: { icon: typeof Tray; text: string }) {
  return (
    <p className="flex flex-col items-center gap-3 px-6 py-12 text-center text-surface-700">
      <Icon size={32} weight="duotone" aria-hidden className="text-surface-500" />
      {text}
    </p>
  );
}

function RecentLeads({ leads, className }: { leads: Lead[]; className?: string }) {
  return (
    <PanelSection id="recent-leads" title="Últimas mensagens" href="/admin/mensagens" linkLabel="Ver todas" className={className}>
      {leads.length === 0 ? (
        <EmptyRow icon={ChatCircleText} text="Nenhuma mensagem ainda. Elas chegam pelo formulário de contato." />
      ) : (
        <ul className="divide-y divide-ink/10">
          {leads.map((lead) => (
            <li key={lead.id} className="flex flex-col gap-1.5 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">{lead.name}</span>
                <StatusTag kind="lead" status={lead.status} />
                <time dateTime={lead.createdAt} className="ml-auto text-xs text-surface-600">
                  {formatDateTime(lead.createdAt)}
                </time>
              </div>
              <p className="text-sm text-surface-700">{excerpt(lead.message)}</p>
              <p className="text-xs text-surface-600">
                {lead.phone ?? lead.email}
                {" · "}
                {lead.source.propertyCode ? `Imóvel ${lead.source.propertyCode}` : `Página ${lead.source.page}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  );
}

function RecentCaptures({ captures }: { captures: CaptureProposal[] }) {
  return (
    <PanelSection id="recent-captures" title="Últimas captações" href="/admin/captacoes" linkLabel="Ver todas">
      {captures.length === 0 ? (
        <EmptyRow icon={Tray} text="Nenhuma proposta ainda. Elas chegam pelo formulário Anuncie." />
      ) : (
        <ul className="divide-y divide-ink/10">
          {captures.map((c) => (
            <li key={c.id} className="flex flex-col gap-1.5 px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-semibold">
                  {TYPE_LABELS[c.property.type]} · {c.property.neighborhood}
                </span>
                <StatusTag kind="capture" status={c.status} />
              </div>
              <p className="text-sm text-surface-700">
                {PURPOSE_BADGES[c.property.purpose]} ·{" "}
                {c.property.expectedPrice === null ? "valor a combinar" : formatCurrency(c.property.expectedPrice)} · {c.property.city}
              </p>
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-surface-600">
                <span>{c.owner.name}</span>
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Images size={14} aria-hidden />
                  {c.photos.length} {c.photos.length === 1 ? "foto" : "fotos"}
                </span>
                <time dateTime={c.createdAt} className="ml-auto whitespace-nowrap">
                  {formatDateTime(c.createdAt)}
                </time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </PanelSection>
  );
}

function Shortcuts() {
  const items = [
    { href: "/admin/imoveis/novo", label: "Cadastrar imóvel", icon: Plus },
    { href: "/admin/site", label: "Editar textos e cores do site", icon: PaintBrush },
    { href: "/admin/mensagens", label: "Responder mensagens", icon: ChatCircleText },
  ];
  return (
    <PanelSection id="shortcuts" title="Atalhos">
      <ul className="divide-y divide-ink/10">
        {items.map(({ href, label, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-50 sm:px-6">
              <Icon size={20} aria-hidden className="text-brand" />
              {label}
              <ArrowRight size={16} aria-hidden className="ml-auto text-surface-500 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
        <li>
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-surface-50 sm:px-6"
          >
            <ArrowSquareOut size={20} aria-hidden className="text-brand" />
            Abrir o site em nova aba
          </a>
        </li>
      </ul>
    </PanelSection>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-7xl" aria-busy="true" aria-label="Carregando painel">
      <Skeleton className="h-3 w-20" />
      <Skeleton className="mt-3 h-10 w-72" />
      <Skeleton className="mt-8 h-32 w-full" />
      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <Skeleton className="h-96 w-full xl:col-span-7" />
        <Skeleton className="h-96 w-full xl:col-span-5" />
      </div>
    </div>
  );
}
