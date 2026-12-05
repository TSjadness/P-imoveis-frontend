import { ArrowRight, House, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import Link from "next/link";

/** Conteúdo do 404 com o visual do site (usado dentro e fora do grupo (public)). */
export function NotFoundContent() {
  return (
    <section aria-labelledby="not-found-title" className="relative overflow-hidden bg-ink text-paper">
      <div className="container-editorial grid min-h-[70vh] items-center gap-10 py-20 lg:grid-cols-12">
        <p
          aria-hidden
          className="select-none font-display text-[clamp(9rem,30vw,22rem)] font-extrabold leading-[0.8] tracking-[-0.06em] text-accent lg:col-span-6"
        >
          404
        </p>
        <div className="lg:col-span-6">
          <p className="flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent-light">
            <span aria-hidden className="h-px w-10 bg-current" />
            Página não encontrada
          </p>
          <h1 id="not-found-title" className="mt-5 text-[clamp(2.4rem,5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
            Este endereço não existe — ou o imóvel já saiu do ar
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-paper/80">
            O link pode estar incompleto ou o anúncio foi removido. Que tal ver o que está disponível agora?
          </p>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/imoveis"
              className="inline-flex items-center justify-center gap-2 bg-accent px-6 py-4 font-semibold text-ink transition-colors hover:bg-paper"
            >
              <MagnifyingGlass size={20} aria-hidden />
              Ver imóveis disponíveis
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 border border-paper/40 px-6 py-4 font-semibold transition-colors hover:border-paper hover:bg-paper/10"
            >
              <House size={20} aria-hidden />
              Ir para o início
            </Link>
          </div>
          <Link href="/contato" className="group mt-8 inline-flex items-center gap-2 font-semibold text-accent-light">
            Procurando algo específico? Fale comigo
            <ArrowRight size={18} aria-hidden className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
