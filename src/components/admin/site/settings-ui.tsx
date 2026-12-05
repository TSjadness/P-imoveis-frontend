"use client";

import { FloppyDisk } from "@phosphor-icons/react";
import { ColorPicker } from "primereact/colorpicker";
import type { ReactNode } from "react";
import type { FieldValues, Path, UseFormRegisterReturn, UseFormSetError } from "react-hook-form";

import { saveSettings } from "@/app/admin/(panel)/site/actions";
import { describedBy, FormField, inputClass } from "@/components/forms/form-field";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import type { SettingsSection } from "@/lib/validation/settings";

/** Campo de texto (input ou textarea) ligado ao `register` do react-hook-form. */
export function TextField({
  id,
  label,
  registration,
  error,
  hint,
  optional,
  multiline,
  rows = 4,
  type = "text",
  placeholder,
  className,
}: {
  id: string;
  label: string;
  registration: UseFormRegisterReturn;
  error?: string;
  hint?: string;
  optional?: boolean;
  multiline?: boolean;
  rows?: number;
  type?: "text" | "email" | "tel" | "url";
  placeholder?: string;
  className?: string;
}) {
  const common = {
    id,
    placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy(id, error, Boolean(hint)),
    ...registration,
  };
  return (
    <FormField id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      {multiline ? <textarea rows={rows} className={cn(inputClass, "resize-y")} {...common} /> : <input type={type} className={inputClass} {...common} />}
    </FormField>
  );
}

/** Envia uma aba para a Server Action e trata erros (toast + setError). Retorna true se salvou. */
export async function submitSettings<T extends FieldValues>(section: SettingsSection, values: T, setError: UseFormSetError<T>): Promise<boolean> {
  const result = await saveSettings(section, values);
  if (result.ok) {
    toast.success({ title: "Configurações salvas", description: "O site já foi atualizado." });
    return true;
  }
  for (const [name, message] of Object.entries(result.fieldErrors ?? {})) setError(name as Path<T>, { message });
  toast.error({ title: "Não foi possível salvar", description: result.message });
  return false;
}

/** Barra de ações no fim de cada aba. */
export function SaveBar({ dirty, saving, label = "Salvar" }: { dirty: boolean; saving: boolean; label?: string }) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 mt-8 flex items-center justify-end gap-4 border-t border-ink/25 bg-paper px-5 py-4 sm:-mx-8 sm:px-8">
      {dirty && (
        <span className="flex animate-step-in items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-accent-strong">
          <span aria-hidden className="size-2 bg-accent" />
          Alterações não salvas
        </span>
      )}
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-accent px-5 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-wait disabled:opacity-70"
      >
        <FloppyDisk size={20} aria-hidden />
        {saving ? "Salvando…" : label}
      </button>
    </div>
  );
}

/** Bloco com título dentro de uma aba. */
export function SettingsGroup({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-ink/15 pt-8 first:border-t-0 first:pt-0 xl:grid-cols-12">
      <div className="xl:col-span-4">
        <h3 className="text-xl font-extrabold tracking-[-0.025em]">{title}</h3>
        {description && <p className="mt-1.5 text-sm leading-relaxed text-surface-700">{description}</p>}
      </div>
      <div className="flex min-w-0 flex-col gap-6 xl:col-span-8">{children}</div>
    </section>
  );
}

/** Cor da marca: ColorPicker da PrimeReact 10 + campo hexadecimal. */
export function ColorField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (hex: string) => void;
  error?: string;
  hint?: string;
}) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <div className="flex items-center gap-3">
        <ColorPicker
          format="hex"
          value={valid ? value.slice(1) : "000000"}
          onChange={(e) => typeof e.value === "string" && onChange(`#${e.value.toUpperCase()}`)}
          aria-label={`Escolher ${label.toLowerCase()}`}
          pt={{
            input: { className: "size-12 cursor-pointer rounded-sm border border-surface-300 p-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong" },
          }}
        />
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.trim())}
          maxLength={7}
          spellCheck={false}
          className={cn(inputClass, "w-full min-w-0 max-w-36 font-mono uppercase")}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, Boolean(hint))}
        />
      </div>
    </FormField>
  );
}
