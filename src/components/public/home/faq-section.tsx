"use client";

import { Accordion, AccordionTab } from "primereact/accordion";

import type { FaqItem } from "@/lib/data/types";

/** Perguntas frequentes (Accordion da PrimeReact 10; estilo em src/lib/prime/brand-pt.ts), com índice em mono. */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion multiple className="border-t border-ink/25">
      {items.map((item, i) => (
        <AccordionTab
          key={item.id}
          header={
            <span className="flex items-baseline gap-5">
              <span className="font-mono text-xs font-medium tabular-nums text-surface-700">{String(i + 1).padStart(2, "0")}</span>
              <span>{item.question}</span>
            </span>
          }
        >
          <p>{item.answer}</p>
        </AccordionTab>
      ))}
    </Accordion>
  );
}
