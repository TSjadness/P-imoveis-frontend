import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { LoginForm } from "@/components/admin/login-form";
import { Toaster } from "@/components/ui/toast";
import { getSiteSettings } from "@/lib/data/queries";
import { demoCredentials } from "@/lib/demo";

export const metadata: Metadata = {
  title: "Entrar no painel",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  const settings = await getSiteSettings();
  // null com DEMO_MODE desligado: a senha só chega ao navegador no modo demonstração.
  const demo = demoCredentials();

  return (
    <>
      <main className="grid min-h-dvh lg:grid-cols-2">
        <section className="grain relative hidden overflow-hidden bg-brand p-12 text-paper lg:flex lg:flex-col lg:justify-between">
          <Link href="/" className="font-display text-2xl">
            {settings.siteName}
          </Link>
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-accent-light">
              <span aria-hidden className="h-px w-10 bg-current" />
              Área restrita
            </p>
            <p className="mt-6 max-w-md font-display text-[clamp(2.75rem,4.5vw,4.5rem)] leading-[0.95] tracking-[-0.03em]">
              Painel do corretor
            </p>
            <p className="mt-6 max-w-sm text-lg text-paper/80">
              Imóveis, mensagens, captações e o conteúdo do site em um só lugar.
            </p>
          </div>
          <p className="text-sm text-paper/70">
            {settings.broker.name} · {settings.broker.creci}
          </p>
        </section>

        <section className="flex items-center justify-center px-5 py-16 sm:px-10">
          <div className="w-full max-w-sm">
            <Link href="/" className="font-display text-xl lg:hidden">
              {settings.siteName}
            </Link>
            <h1 className="mt-8 text-4xl font-normal lg:mt-0">Entrar</h1>
            <p className="mt-2 text-surface-700">
              Use o e-mail e a senha definidos no arquivo de configuração.
            </p>
            {/* O formulário só aparece depois do JavaScript (useSearchParams); reservar a altura dele evita o salto de layout (CLS). Alturas medidas: 15,8rem sem o card demo, 38,1rem com ele. */}
            <div
              className={
                demo ? "mt-10 min-h-[38.1rem]" : "mt-10 min-h-[15.8rem]"
              }
            >
              <Suspense>
                <LoginForm demo={demo} />
              </Suspense>
            </div>
            <Link
              href="/"
              className="mt-10 inline-block text-sm text-surface-700 hover:text-accent-strong"
            >
              ← Voltar ao site
            </Link>
          </div>
        </section>
      </main>
      {demo && <Toaster position="bottom-center" />}
    </>
  );
}
