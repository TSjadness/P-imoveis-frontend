import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";

/**
 * Faixa fina acima do header (só com DEMO_MODE=true; ver `isDemoMode`). Rola junto com a página, enquanto o header segue
 * grudado no topo. Altura fixa (36px) e renderizada no servidor: não causa salto de layout. Texto TINTA sobre Sol (6,1:1).
 */
export function DemoBar() {
  return (
    <aside aria-label="Versão de demonstração" style={{ viewTransitionName: "demo-bar" }} className="bg-accent text-ink">
      <div className="container-editorial flex h-9 items-center justify-between gap-3">
        <p className="min-w-0 truncate font-mono text-[0.68rem] font-medium uppercase tracking-[0.06em] sm:text-xs">
          <span className="sm:hidden">Versão de demonstração</span>
          <span className="hidden sm:inline">Versão de demonstração — conheça também o painel do corretor</span>
        </p>
        <Link
          href="/admin/login"
          className="inline-flex h-7 shrink-0 items-center gap-1.5 bg-ink px-3 text-xs font-semibold text-paper transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          Painel de gestão
          <ArrowUpRight size={14} weight="bold" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
