"use client";

import { InputNumber } from "primereact/inputnumber";
import { InputSwitch } from "primereact/inputswitch";
import type { ReactNode } from "react";
import { useController, type Control, type FieldPath, type FieldValues } from "react-hook-form";

import { describedBy, FormField } from "@/components/forms/form-field";
import { cn } from "@/lib/utils";

/*
 * Campos do admin ligados ao react-hook-form via useController.
 * Números: InputNumber da PrimeReact 10 (moeda BRL em pt-BR ou inteiro/decimal com sufixo).
 */

interface NumberFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  id: string;
  label: string;
  hint?: string;
  optional?: boolean;
  currency?: boolean;
  suffix?: string;
  /** Campo opcional: vazio = null. Obrigatório: vazio = 0. */
  nullable?: boolean;
  max?: number;
  className?: string;
}

export function NumberField<T extends FieldValues>({
  control,
  name,
  id,
  label,
  hint,
  optional,
  currency,
  suffix,
  nullable,
  max,
  className,
}: NumberFieldProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const error = fieldState.error?.message;
  return (
    <FormField id={id} label={label} error={error} hint={hint} optional={optional} className={className}>
      <InputNumber
        inputId={id}
        inputRef={field.ref}
        name={field.name}
        value={typeof field.value === "number" ? field.value : null}
        onValueChange={(e) => field.onChange(typeof e.value === "number" ? e.value : nullable ? null : 0)}
        onBlur={field.onBlur}
        mode={currency ? "currency" : "decimal"}
        currency={currency ? "BRL" : undefined}
        locale="pt-BR"
        maxFractionDigits={currency ? 2 : 0}
        minFractionDigits={0}
        min={0}
        max={max}
        suffix={suffix}
        invalid={Boolean(error)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, Boolean(hint))}
        pt={{ root: { className: "flex w-full" } }}
      />
    </FormField>
  );
}

/** Interruptor com rótulo e descrição (ex.: Publicado, Destaque). */
export function SwitchField<T extends FieldValues>({
  control,
  name,
  id,
  label,
  description,
  className,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  id: string;
  label: string;
  description?: ReactNode;
  className?: string;
}) {
  const { field } = useController({ control, name });
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block font-semibold">{label}</span>
        {description && <span className="mt-0.5 block text-sm text-surface-700">{description}</span>}
      </label>
      <InputSwitch inputId={id} checked={Boolean(field.value)} onChange={(e) => field.onChange(Boolean(e.value))} />
    </div>
  );
}
