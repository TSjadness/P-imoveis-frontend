"use client";

import type { ReactNode } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { cn } from "@/lib/utils";

import { FieldError } from "./form-field";

/** Caixa de consentimento (checkbox nativo, acessível) com texto longo e erro. */
export function ConsentCheckbox({
  id,
  registration,
  error,
  children,
}: {
  id: string;
  registration: UseFormRegisterReturn;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn(
          "flex cursor-pointer items-start gap-3 border bg-paper p-4 text-[0.95rem] leading-relaxed transition-colors has-[:checked]:border-ink has-[:checked]:bg-surface-100",
          error ? "border-accent-strong" : "border-surface-500 hover:border-ink",
        )}
      >
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 size-5 shrink-0 cursor-pointer accent-[var(--brand-primary)]"
          {...registration}
        />
        <span>{children}</span>
      </label>
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}
