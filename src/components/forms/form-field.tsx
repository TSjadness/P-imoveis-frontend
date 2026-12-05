"use client";

import { WarningCircle } from "@phosphor-icons/react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
 * Peças de formulário (sem estado) compartilhadas pelo site e pelo admin.
 * Os campos de texto são <input>/<textarea> nativos com o visual dos componentes da PrimeReact:
 * funcionam com o `register` do react-hook-form sem Controller.
 */

export const inputClass = cn(
  "block w-full border border-surface-400 bg-paper px-3.5 py-3 text-base text-ink sm:text-[0.95rem]",
  "placeholder:text-surface-500 transition-[border-color,box-shadow,background-color] duration-200 hover:border-ink",
  "focus:border-ink focus:shadow-[inset_0_-3px_0_0_var(--brand-accent)] focus:outline-none",
  "aria-[invalid=true]:border-accent-strong aria-[invalid=true]:bg-accent/5 aria-[invalid=true]:shadow-[inset_0_-3px_0_0_var(--brand-accent-strong)]",
  "disabled:cursor-not-allowed disabled:bg-surface-100 disabled:text-surface-600",
);

export const labelClass = "font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: ReactNode;
}

/** Rótulo + controle + dica/erro. O controle deve usar `aria-describedby={describedBy(id, …)}`. */
export function FormField({ id, label, error, hint, optional, className, children }: FormFieldProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
        {optional && <span className="ml-1.5 font-normal normal-case tracking-normal text-surface-600 max-sm:sr-only">(opcional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-surface-700">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="flex animate-step-in items-start gap-1.5 text-sm font-medium text-accent-strong">
      <WarningCircle size={16} weight="bold" aria-hidden className="mt-0.5 shrink-0" />
      {message}
    </p>
  );
}

/** aria-describedby do controle: aponta para o erro (se houver) ou para a dica. */
export function describedBy(id: string, error?: string, hint?: boolean): string | undefined {
  if (error) return `${id}-error`;
  return hint ? `${id}-hint` : undefined;
}

/**
 * Campo-armadilha para robôs (honeypot): fora da tela, fora da ordem de tabulação e
 * escondido de leitores de tela. Pessoas nunca preenchem.
 */
export function Honeypot({ name = "website", value, onChange }: { name?: string; value?: string; onChange?: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
      <label htmlFor={`hp-${name}`}>Não preencha este campo</label>
      <input
        id={`hp-${name}`}
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      />
    </div>
  );
}
