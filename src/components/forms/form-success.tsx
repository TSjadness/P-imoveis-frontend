"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

/** Tela de sucesso animada: selo que se desenha + título e conteúdo que sobem. */
export function FormSuccess({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-col items-start">
      <svg viewBox="0 0 96 96" className="size-24 text-brand" aria-hidden>
        <m.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
        <m.path
          d="M30 50 L43 62 L67 36"
          fill="none"
          stroke="var(--brand-accent)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, delay: 0.55, ease: "easeOut" }}
        />
      </svg>
      <m.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="mt-8"
      >
        <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">{title}</h2>
        {children && <div className="mt-4 max-w-xl text-lg leading-relaxed text-surface-700">{children}</div>}
      </m.div>
    </div>
  );
}
