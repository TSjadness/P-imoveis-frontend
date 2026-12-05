import type { ReactNode } from "react";

/** Cabeçalho padrão das telas do admin. */
export function AdminPageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong">{eyebrow}</p>}
        <h1 className="mt-2 text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-surface-700">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </header>
  );
}
