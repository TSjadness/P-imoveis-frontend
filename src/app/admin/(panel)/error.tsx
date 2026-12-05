"use client";

import { ArrowClockwise, SquaresFour } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect } from "react";

/** Erro inesperado no painel: mantém o menu e oferece tentar de novo. */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <div className="mx-auto max-w-xl border border-ink/10 bg-paper p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong">Erro</p>
      <h1 className="mt-3 text-3xl font-normal">Esta tela não carregou</h1>
      <p className="mt-3 text-surface-700">Pode ter sido uma falha momentânea. Nada foi perdido do que já estava salvo.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex items-center gap-2 bg-brand px-5 py-3 font-semibold text-paper hover:bg-primary-emphasis"
        >
          <ArrowClockwise size={18} aria-hidden />
          Tentar de novo
        </button>
        <Link href="/admin" className="inline-flex items-center gap-2 border border-surface-300 px-5 py-3 font-semibold hover:border-ink">
          <SquaresFour size={18} aria-hidden />
          Voltar ao painel
        </Link>
      </div>
      {digest && <p className="mt-6 text-xs text-surface-600">Código: {digest}</p>}
    </div>
  );
}
