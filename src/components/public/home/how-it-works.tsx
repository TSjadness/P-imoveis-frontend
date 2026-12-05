"use client";

import { AnimatePresence, m, useInView } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { HowItWorksStep } from "@/lib/data/types";
import { cn } from "@/lib/utils";

function StepBlock({ step, index, onActive }: { step: HowItWorksStep; index: number; onActive: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-45% 0px -45% 0px" });

  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <li ref={ref} className="flex min-h-[46vh] flex-col justify-center border-t border-paper/25 py-10 first:border-t-0 md:border-l md:border-t-0 md:py-0 md:pl-10">
      <span className="font-mono text-5xl font-semibold tabular-nums text-accent md:hidden">{String(index + 1).padStart(2, "0")}</span>
      <h3 className="mt-3 text-3xl font-extrabold leading-[0.98] tracking-[-0.035em] md:mt-0 md:text-5xl">{step.title}</h3>
      <p className="mt-4 max-w-lg text-lg leading-relaxed text-paper/75">{step.description}</p>
    </li>
  );
}

/**
 * "Como funciona" sobre Tinta: a coluna esquerda fica fixa e mostra o numeral gigante em mono da etapa ativa conforme a
 * rolagem; as etapas ficam ao lado de um fio vertical de 1px.
 */
export function HowItWorks({ steps, heading }: { steps: HowItWorksStep[]; heading: ReactNode }) {
  const [active, setActive] = useState(0);

  return (
    <div className="grid gap-10 md:grid-cols-12">
      <div className="md:col-span-5">
        <div className="md:sticky md:top-28">
          {heading}
          <div className="mt-10 hidden items-end gap-6 md:flex" aria-hidden>
            <div className="relative h-[10rem] w-[13rem] overflow-hidden font-mono text-[10rem] font-semibold leading-none tracking-[-0.06em] text-accent">
              <AnimatePresence mode="popLayout" initial={false}>
                <m.span
                  key={active}
                  className="absolute inset-0 tabular-nums"
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "-100%" }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  {String(active + 1).padStart(2, "0")}
                </m.span>
              </AnimatePresence>
            </div>
            <ol className="mb-4 flex gap-2">
              {steps.map((step, i) => (
                <li key={step.id} className={cn("h-1 w-8 transition-colors duration-500", i <= active ? "bg-accent" : "bg-paper/25")} />
              ))}
            </ol>
          </div>
        </div>
      </div>
      <ol className="md:col-span-7">
        {steps.map((step, i) => (
          <StepBlock key={step.id} step={step} index={i} onActive={setActive} />
        ))}
      </ol>
    </div>
  );
}
