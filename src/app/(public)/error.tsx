"use client";

import { ArrowClockwise, House } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect } from "react";

/** Erro inesperado no site público: mantém header/footer e oferece tentar de novo. */
export default function PublicError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <section aria-labelledby="error-title" className="grid min-h-[60vh] items-center bg-ink py-20 text-paper">
      <div className="container-editorial">
       <div className="max-w-2xl">
        <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
          <span aria-hidden className="h-px w-10 bg-current" />
          Algo saiu do lugar
        </p>
        <h1 id="error-title" className="mt-5 text-[clamp(2.4rem,5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
          Não consegui carregar esta página
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-paper/80">
          Pode ter sido uma falha momentânea. Tente de novo; se continuar, volte ao início ou fale comigo pelo WhatsApp.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center justify-center gap-2 bg-accent px-6 py-4 font-semibold text-ink transition-colors hover:bg-paper"
          >
            <ArrowClockwise size={20} aria-hidden />
            Tentar de novo
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border border-paper/40 px-6 py-4 font-semibold transition-colors hover:border-paper hover:bg-paper/10"
          >
            <House size={20} aria-hidden />
            Ir para o início
          </Link>
        </div>
        {digest && <p className="mt-8 font-mono text-xs text-paper/60">Código do erro: {digest}</p>}
       </div>
      </div>
    </section>
  );
}
