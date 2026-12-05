"use client";

import { WarningCircle } from "@phosphor-icons/react";
import { ConfirmDialog } from "primereact/confirmdialog";

/**
 * Ponto de montagem do confirmDialog() da PrimeReact 10, com os botões no visual da marca.
 * Coloque um <ConfirmHost /> na tela que chama confirmDialog({ header, message, accept, ... }).
 */
export function ConfirmHost() {
  return (
    <ConfirmDialog
      icon={<WarningCircle size={28} weight="duotone" aria-hidden className="shrink-0 text-accent-strong" />}
      pt={{
        root: { className: "w-[min(92vw,30rem)] rounded-sm border border-ink/10 bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(28,26,23,0.55)]" },
        header: { className: "flex items-center justify-between px-6 pt-6 font-display text-2xl" },
        content: { className: "flex items-start gap-4 px-6 py-4 text-surface-800" },
        message: { className: "leading-relaxed" },
        footer: { className: "flex justify-end gap-2 px-6 pb-6 pt-2" },
        acceptButton: {
          root: { className: "inline-flex items-center rounded-sm bg-accent-strong px-5 py-2.5 font-semibold text-paper hover:bg-ink" },
        },
        rejectButton: {
          root: { className: "inline-flex items-center rounded-sm border border-surface-300 px-5 py-2.5 font-semibold hover:border-ink" },
        },
      }}
    />
  );
}
