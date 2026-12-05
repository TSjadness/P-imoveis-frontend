import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Abertura das páginas internas: faixa Tinta de ponta a ponta com rótulo em mono, título gigante em Bricolage 800 e
 * subtítulo. `tone="paper"` mantém o fundo Papel (usado quando a página já abre com outro bloco escuro).
 */
export function PageIntro({
  eyebrow,
  title,
  subtitle,
  className,
  children,
  tone = "ink",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  className?: string;
  children?: ReactNode;
  tone?: "ink" | "paper";
}) {
  const dark = tone === "ink";
  return (
    <header className={cn(dark ? "bg-ink text-paper" : "text-ink", "pb-14 pt-12 md:pb-20 md:pt-20", className)}>
      <div className="container-editorial">
        <p
          className={cn(
            "flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em]",
            dark ? "text-accent-light" : "text-accent-strong",
          )}
        >
          <span aria-hidden className="h-px w-10 bg-current" />
          {eyebrow}
        </p>
        <h1 className="mt-6 max-w-6xl text-[clamp(2.75rem,8vw,7.5rem)] font-extrabold leading-[0.9] tracking-[-0.045em]">{title}</h1>
        {subtitle && (
          <p className={cn("mt-8 max-w-2xl text-lg leading-relaxed md:text-xl", dark ? "text-paper/80" : "text-surface-700")}>{subtitle}</p>
        )}
        {children}
        <span aria-hidden className="rule-draw mt-10 block h-1 w-20 bg-accent" />
      </div>
    </header>
  );
}
