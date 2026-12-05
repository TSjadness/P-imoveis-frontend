"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import type { DayActivity, StatusCount } from "@/lib/admin/dashboard-stats";
import { cn, plural } from "@/lib/utils";

/*
 * Cores das séries, validadas com scripts/validate_palette.js (guia dataviz): faixa de luminosidade, croma, separação
 * para daltônicos (ΔE 11,9 > 8) e contraste ≥ 3:1 contra o papel. O petróleo da marca (#0F3B3A) é escuro demais para
 * uma série de gráfico, então o gráfico usa um degrau mais claro da mesma família. São fixas de propósito: mudar a cor
 * da marca no painel não pode quebrar a validação.
 */
const SERIES_LEADS = "#13948C";
const SERIES_CAPTURES = "#C0603A";

/** Moldura comum: título, legenda, alternância gráfico/tabela. A tabela é o caminho sem mouse nem cor. */
function ChartFrame({
  title,
  summary,
  legend,
  chart,
  table,
  className,
}: {
  title: string;
  summary: string;
  legend?: ReactNode;
  chart: ReactNode;
  table: ReactNode;
  className?: string;
}) {
  const [asTable, setAsTable] = useState(false);
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className={cn("flex flex-col border border-ink/10 bg-paper p-5 sm:p-6", className)}>
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={headingId} className="text-xl font-normal">
            {title}
          </h2>
          <p className="mt-1 text-sm text-surface-700">{summary}</p>
        </div>
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className="rounded-sm border border-surface-300 px-3 py-1.5 text-sm font-semibold transition-colors hover:border-ink"
        >
          {asTable ? "Ver gráfico" : "Ver como tabela"}
        </button>
      </header>
      {legend && !asTable && <div className="mt-4">{legend}</div>}
      <div className="mt-4 flex-1">{asTable ? table : chart}</div>
    </section>
  );
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul aria-label="Legenda" className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-surface-800">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span aria-hidden className="size-2.5 rounded-xs" style={{ background: item.color }} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------- contatos por dia

/** Largura inicial (servidor e 1ª pintura); depois o gráfico mede o contêiner e desenha em pixels reais. */
const DEFAULT_W = 640;
const MIN_W = 280;
const H = 236;
const M = { top: 14, right: 8, bottom: 28, left: 30 };
const PLOT_H = H - M.top - M.bottom;
const GAP = 2;

/** Coluna com os dois cantos de CIMA arredondados e a base reta (a base é a linha de zero). */
function topRounded(x: number, y: number, w: number, h: number, r: number): string {
  const radius = Math.min(r, h, w / 2);
  return `M${x},${y + h}V${y + radius}Q${x},${y} ${x + radius},${y}H${x + w - radius}Q${x + w},${y} ${x + w},${y + radius}V${y + h}Z`;
}

function describe(day: DayActivity): string {
  const total = day.leads + day.captures;
  if (total === 0) return `${day.label}: nenhum contato`;
  return `${day.label}: ${plural(day.leads, "mensagem", "mensagens")} e ${plural(day.captures, "captação", "captações")}`;
}

export function ActivityChart({ days, className }: { days: DayActivity[]; className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  // Desenhar o SVG na largura real (viewBox = pixels) mantém o texto dos eixos em 11px em qualquer tela.
  const [width, setWidth] = useState(DEFAULT_W);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(MIN_W, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const W = width;
  const plotW = W - M.left - M.right;
  const totalLeads = days.reduce((s, d) => s + d.leads, 0);
  const totalCaptures = days.reduce((s, d) => s + d.captures, 0);
  const total = totalLeads + totalCaptures;

  const peak = Math.max(1, ...days.map((d) => d.leads + d.captures));
  const step = peak <= 4 ? 1 : Math.ceil(peak / 4);
  const yMax = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: yMax / step + 1 }, (_, i) => i * step);

  const band = plotW / days.length;
  const barW = Math.min(18, Math.max(3, band - 4));
  const baseY = M.top + PLOT_H;
  const yOf = (v: number) => baseY - (v / yMax) * PLOT_H;
  const xOf = (i: number) => M.left + i * band + (band - barW) / 2;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = days.length - 1;
    const current = active ?? last;
    const next =
      event.key === "ArrowLeft" ? Math.max(0, current - 1) : event.key === "ArrowRight" ? Math.min(last, current + 1) : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  const shown = active === null ? null : days[active];
  const tipLeft = active === null ? 0 : ((M.left + (active + 0.5) * band) / W) * 100;
  const tipShift = active === null ? 0 : active < 4 ? 0 : active > days.length - 5 ? -100 : -50;

  return (
    <ChartFrame
      className={className}
      title="Contatos recebidos"
      summary={total === 0 ? "Nenhum contato nos últimos 30 dias." : `${plural(total, "contato", "contatos")} nos últimos 30 dias.`}
      legend={
        <Legend
          items={[
            { label: `Mensagens (${totalLeads})`, color: SERIES_LEADS },
            { label: `Captações (${totalCaptures})`, color: SERIES_CAPTURES },
          ]}
        />
      }
      chart={
        <div
          ref={box}
          tabIndex={0}
          role="group"
          aria-label="Gráfico de colunas: contatos recebidos por dia nos últimos 30 dias. Use as setas do teclado para percorrer os dias."
          onKeyDown={onKeyDown}
          onFocus={() => setActive((a) => a ?? days.length - 1)}
          onBlur={() => setActive(null)}
          onPointerLeave={() => setActive(null)}
          className="relative rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-strong"
        >
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="block max-w-full" role="presentation">
            {/* Grade: fios finos e sólidos, um degrau acima do papel. */}
            {ticks.map((t) => (
              <g key={t}>
                <line x1={M.left} x2={W - M.right} y1={yOf(t)} y2={yOf(t)} className="stroke-surface-200" strokeWidth={1} />
                <text x={M.left - 8} y={yOf(t)} dy="0.32em" textAnchor="end" className="fill-surface-600 text-[11px] tabular-nums">
                  {t}
                </text>
              </g>
            ))}

            {days.map((day, i) => {
              const x = xOf(i);
              const leadsH = (day.leads / yMax) * PLOT_H;
              const capsH = (day.captures / yMax) * PLOT_H;
              const gap = day.leads > 0 && day.captures > 0 ? GAP : 0;
              return (
                <g key={day.date}>
                  {active === i && <rect x={M.left + i * band} y={M.top} width={band} height={PLOT_H} className="fill-surface-100" />}
                  {day.leads > 0 &&
                    (day.captures === 0 ? (
                      <path d={topRounded(x, yOf(day.leads), barW, leadsH, 4)} fill={SERIES_LEADS} />
                    ) : (
                      <rect x={x} y={baseY - leadsH} width={barW} height={leadsH} fill={SERIES_LEADS} />
                    ))}
                  {day.captures > 0 && <path d={topRounded(x, baseY - leadsH - capsH, barW, capsH - gap, 4)} fill={SERIES_CAPTURES} />}
                  {/* Área de acerto: a faixa inteira do dia, muito maior que a coluna. */}
                  <rect
                    x={M.left + i * band}
                    y={M.top}
                    width={band}
                    height={PLOT_H}
                    fill="transparent"
                    onPointerEnter={() => setActive(i)}
                    onPointerMove={() => setActive(i)}
                  />
                </g>
              );
            })}

            <line x1={M.left} x2={W - M.right} y1={baseY} y2={baseY} className="stroke-surface-300" strokeWidth={1} />
            {days.map((day, i) =>
              // Um rótulo a cada 7 dias + "hoje"; o último múltiplo de 7 fica de fora se estiver colado em "hoje" (colidiria).
              (i % 7 === 0 && i <= days.length - 4) || i === days.length - 1 ? (
                <text
                  key={day.date}
                  x={M.left + (i + 0.5) * band}
                  y={H - 8}
                  textAnchor={i === 0 ? "start" : i === days.length - 1 ? "end" : "middle"}
                  className="fill-surface-600 text-[11px] tabular-nums"
                >
                  {i === days.length - 1 ? "hoje" : day.label}
                </text>
              ) : null,
            )}
          </svg>

          {total === 0 && (
            <p className="pointer-events-none absolute inset-0 grid place-items-center pb-8 text-sm text-surface-700">Sem contatos neste período</p>
          )}

          {shown && (
            <div
              role="tooltip"
              className="pointer-events-none absolute top-0 z-10 min-w-40 border border-ink/10 bg-paper px-3 py-2 text-sm shadow-[0_12px_30px_-12px_rgba(28,26,23,0.35)]"
              style={{ left: `${tipLeft}%`, transform: `translateX(${tipShift}%)` }}
            >
              <p className="text-xs text-surface-700">{shown.label}</p>
              {[
                { name: "Mensagens", value: shown.leads, color: SERIES_LEADS },
                { name: "Captações", value: shown.captures, color: SERIES_CAPTURES },
              ].map((row) => (
                <p key={row.name} className="mt-1 flex items-center gap-2">
                  <span aria-hidden className="h-0.5 w-3" style={{ background: row.color }} />
                  <strong className="tabular-nums">{row.value}</strong>
                  <span className="text-surface-700">{row.name}</span>
                </p>
              ))}
            </div>
          )}
          <p className="sr-only" aria-live="polite">
            {shown ? describe(shown) : ""}
          </p>
        </div>
      }
      table={
        <div className="max-h-72 overflow-auto border border-ink/10">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Contatos recebidos por dia nos últimos 30 dias</caption>
            <thead className="sticky top-0 bg-surface-50">
              <tr className="border-b hairline">
                <th scope="col" className="px-3 py-2 font-semibold">
                  Dia
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Mensagens
                </th>
                <th scope="col" className="px-3 py-2 text-right font-semibold">
                  Captações
                </th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((day) => (
                <tr key={day.date} className="border-b hairline last:border-b-0">
                  <th scope="row" className="px-3 py-1.5 font-normal tabular-nums">
                    {day.label}
                  </th>
                  <td className="px-3 py-1.5 text-right tabular-nums">{day.leads}</td>
                  <td className="px-3 py-1.5 text-right tabular-nums">{day.captures}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    />
  );
}

// ---------------------------------------------------------------- imóveis por situação

export function PropertyStatusChart({ rows, className }: { rows: StatusCount[]; className?: string }) {
  const total = rows.reduce((s, r) => s + r.count, 0);
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ChartFrame
      className={className}
      title="Imóveis por situação"
      summary={`${plural(total, "imóvel", "imóveis")} cadastrados.`}
      chart={
        <ul aria-label="Imóveis por situação" className="flex flex-col gap-3">
          {rows.map((row) => {
            const share = total === 0 ? 0 : Math.round((row.count / total) * 100);
            return (
              <li
                key={row.key}
                tabIndex={0}
                aria-label={`${row.label}: ${plural(row.count, "imóvel", "imóveis")}, ${share}% do total`}
                className="group relative rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-strong"
              >
                <p className="text-sm text-surface-800">{row.label}</p>
                <div className="mt-1 flex items-center gap-2 pr-10">
                  {/* Uma barra fina (12px), base reta e ponta arredondada; o valor fica na ponta. */}
                  <span
                    aria-hidden
                    className="block h-3 rounded-r-[4px] transition-[width] duration-500 ease-editorial"
                    style={{ width: `${(row.count / max) * 100}%`, background: SERIES_LEADS, minWidth: row.count > 0 ? 4 : 0 }}
                  />
                  <span aria-hidden className="font-display text-lg leading-none tabular-nums">
                    {row.count}
                  </span>
                </div>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute right-0 top-0 border border-ink/10 bg-paper px-2.5 py-1 text-xs opacity-0 shadow-[0_12px_30px_-12px_rgba(28,26,23,0.35)] transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <strong className="tabular-nums">{row.count}</strong> · {share}% do total
                </span>
              </li>
            );
          })}
        </ul>
      }
      table={
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Imóveis por situação</caption>
          <thead>
            <tr className="border-b hairline">
              <th scope="col" className="py-2 font-semibold">
                Situação
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                Imóveis
              </th>
              <th scope="col" className="py-2 text-right font-semibold">
                %
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-b hairline last:border-b-0">
                <th scope="row" className="py-2 font-normal">
                  {row.label}
                </th>
                <td className="py-2 text-right tabular-nums">{row.count}</td>
                <td className="py-2 text-right tabular-nums">{total === 0 ? 0 : Math.round((row.count / total) * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    />
  );
}
