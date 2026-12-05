"use client";

import { useId, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";

export interface Choice {
  value: string;
  label: string;
  count?: number;
}

interface ChoiceGroupProps {
  label: string;
  choices: Choice[];
  value: string;
  onChange: (value: string) => void;
  /** "segmented" = botões lado a lado; "list" = lista vertical com contagem à direita. */
  layout?: "segmented" | "list" | "joined" | "chips";
  className?: string;
}

/** Grupo de opções exclusivas (role="radiogroup") com navegação por setas. */
export function ChoiceGroup({ label, choices, value, onChange, layout = "segmented", className }: ChoiceGroupProps) {
  const labelId = useId();
  const activeIndex = Math.max(0, choices.findIndex((c) => c.value === value));

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!delta) return;
    event.preventDefault();
    const next = choices[(activeIndex + delta + choices.length) % choices.length];
    onChange(next.value);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("[role=radio]");
    buttons[(activeIndex + delta + choices.length) % choices.length]?.focus();
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <span id={labelId} className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">
        {label}
      </span>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        onKeyDown={onKeyDown}
        className={cn(
          layout === "segmented" && "flex flex-wrap gap-1.5",
          layout === "chips" && "flex flex-wrap gap-1.5",
          layout === "list" && "flex flex-col",
          layout === "joined" && "grid auto-cols-fr grid-flow-col overflow-hidden border border-ink/25",
        )}
      >
        {choices.map((choice, i) => {
          const checked = choice.value === value;
          const empty = choice.count === 0 && !checked;
          return (
            <button
              key={choice.value || "__all"}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={i === activeIndex ? 0 : -1}
              onClick={() => onChange(choice.value)}
              className={cn(
                "transition-colors",
                layout === "segmented" && "rounded-sm border px-3 py-2 text-sm font-semibold",
                layout === "chips" && "inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-sm font-medium active:scale-[0.97]",
                layout === "joined" && "flex items-center justify-center gap-1.5 px-2 py-2.5 text-sm font-semibold [&:not(:first-child)]:border-l [&:not(:first-child)]:border-ink",
                layout === "list" && "flex items-center justify-between border-b border-surface-200 py-2.5 text-left text-[0.95rem]",
                (layout === "segmented" || layout === "chips") &&
                  (checked ? "border-ink/25 bg-ink text-paper" : "border-surface-500 bg-paper hover:border-ink hover:bg-surface-100"),
                layout === "joined" && (checked ? "bg-ink text-paper" : "bg-paper hover:bg-accent"),
                layout === "list" && (checked ? "font-semibold text-accent-strong" : "hover:text-accent-strong"),
                empty && "text-surface-500",
              )}
            >
              <span>{choice.label}</span>
              {choice.count !== undefined && (
                <span className={cn("tabular-nums", layout !== "list" ? "font-mono text-[0.7rem] opacity-70" : "text-sm text-muted-color")}>
                  {choice.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
