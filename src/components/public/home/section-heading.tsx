import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  id: string;
  /** Posição da seção entre as numeradas visíveis (01, 02…). */
  index?: number;
  /** Quantas seções numeradas existem: vira o "/ 08" do marcador. */
  total?: number;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** "ink" = sobre Papel · "paper" = sobre Tinta · "accent" = sobre Sol. */
  tone?: "ink" | "paper" | "accent";
  className?: string;
  action?: ReactNode;
}

const pad = (n: number) => String(n).padStart(2, "0");

const TONES = {
  ink: { rule: "border-ink/25", eyebrow: "text-accent-strong", subtitle: "text-surface-700", bar: "bg-accent" },
  paper: { rule: "border-paper/25", eyebrow: "text-accent-light", subtitle: "text-paper/75", bar: "bg-accent" },
  accent: { rule: "border-ink/40", eyebrow: "text-ink", subtitle: "text-ink/85", bar: "bg-ink" },
} as const;

/**
 * Cabeçalho de seção "arquitetônico": fio de 1px com o marcador em mono ("01 / 08 — Destaques"), título gigante em
 * Bricolage 800 e uma barra que se desenha ao rolar (CSS scroll-driven, ver .rule-draw em globals.css).
 */
export function SectionHeading({ id, index, total, eyebrow, title, subtitle, tone = "ink", className, action }: SectionHeadingProps) {
  const t = TONES[tone];
  const hasMarker = Boolean(eyebrow) || index !== undefined;
  return (
    <div className={className}>
      {hasMarker && (
        <p className={cn("flex items-center gap-4 border-t pt-4 font-mono text-xs font-medium uppercase tracking-[0.08em]", t.rule)}>
          {index !== undefined && (
            <span className="tabular-nums">
              {pad(index)}
              {total ? <span className={tone === "accent" ? "opacity-85" : "opacity-60"}> / {pad(total)}</span> : null}
            </span>
          )}
          {index !== undefined && eyebrow && <span aria-hidden className="h-px w-8 bg-current opacity-60" />}
          {eyebrow && <span className={t.eyebrow}>{eyebrow}</span>}
        </p>
      )}
      <div className={cn("flex flex-col gap-6 md:flex-row md:items-end md:justify-between", hasMarker && "mt-6")}>
        <div className="max-w-4xl">
          <h2 id={id} className="text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold leading-[0.92] tracking-[-0.04em]">
            {title}
          </h2>
          {subtitle && <p className={cn("mt-5 max-w-xl text-lg leading-relaxed", t.subtitle)}>{subtitle}</p>}
          <span aria-hidden className={cn("rule-draw mt-7 block h-1 w-20", t.bar)} />
        </div>
        {action}
      </div>
    </div>
  );
}
