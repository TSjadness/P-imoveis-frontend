"use client";

import { Dropdown } from "primereact/dropdown";
import { useId } from "react";

import { cn } from "@/lib/utils";

export interface FieldOption {
  value: string;
  label: string;
  /** Contagem exibida ao lado do rótulo (ex.: "Casa · 4"). */
  count?: number;
  disabled?: boolean;
}

interface FieldSelectProps {
  label: string;
  options: FieldOption[];
  /** "" = nenhum valor (mostra o placeholder). */
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
  className?: string;
  size?: "small" | "normal" | "large";
  /** "dark" = sobre fundo Tinta (hero). */
  tone?: "light" | "dark";
}

const SIZE_CLASSES = {
  small: "py-1.5 text-sm",
  normal: "py-2.5",
  large: "py-3 text-base",
} as const;

/** Rótulo + Dropdown da PrimeReact 10, com opção "todos" e contagem por opção. */
export function FieldSelect({ label, options, value, onChange, placeholder, disabled, className, size = "large", tone = "light" }: FieldSelectProps) {
  const labelId = useId();
  const inputId = useId();
  const allOption: FieldOption = { value: "", label: placeholder };
  const list = [allOption, ...options];

  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      {/* O foco do teclado fica num input oculto da Prime (inputId): o <label> dá nome a ele. */}
      <label id={labelId} htmlFor={inputId} className={cn("font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em]", tone === "dark" ? "text-paper/75" : "text-muted-color")}>
        {label}
      </label>
      <Dropdown
        value={value}
        options={list}
        optionLabel="label"
        optionValue="value"
        optionDisabled="disabled"
        onChange={(e) => onChange(typeof e.value === "string" ? e.value : "")}
        placeholder={placeholder}
        disabled={disabled}
        inputId={inputId}
        ariaLabelledBy={labelId}
        itemTemplate={(option: FieldOption) => (
          <span className="flex w-full items-center justify-between gap-4">
            <span>{option.label}</span>
            {option.count !== undefined && <span className="text-xs tabular-nums text-muted-color">{option.count}</span>}
          </span>
        )}
        pt={
          tone === "dark"
            ? {
                root: { className: "border-paper/30 bg-paper/5 hover:border-paper/70" },
                input: { className: cn(SIZE_CLASSES[size], value ? "text-paper" : "text-paper/75") },
                trigger: { className: "text-paper/80" },
              }
            : { input: { className: SIZE_CLASSES[size] } }
        }
      />
    </div>
  );
}
