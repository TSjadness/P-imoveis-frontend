"use client";

import "./globals.css";

/**
 * Último recurso: erro no layout raiz. Substitui o documento inteiro, então não tem acesso às
 * configurações do site; usa as cores padrão da marca definidas no CSS.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="pt-BR">
      <body className="flex min-h-screen items-center bg-sand text-ink">
        <title>Erro inesperado</title>
        <main className="mx-auto max-w-xl px-6 py-20">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-strong">Erro inesperado</p>
          <h1 className="mt-4 text-4xl font-normal leading-tight" style={{ fontFamily: "Georgia, serif" }}>
            O site está com um problema temporário
          </h1>
          <p className="mt-4 text-lg text-surface-700">Tente novamente em alguns instantes.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-8 bg-brand px-6 py-4 font-semibold text-paper hover:bg-primary-emphasis"
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
