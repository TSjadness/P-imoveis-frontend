import { SquaresFour } from "@phosphor-icons/react/ssr";
import Link from "next/link";

/** 404 dentro do painel (ex.: imóvel excluído). */
export default function AdminNotFound() {
  return (
    <div className="mx-auto max-w-xl border border-ink/10 bg-paper p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong">Não encontrado</p>
      <h1 className="mt-3 text-3xl font-normal">Este registro não existe mais</h1>
      <p className="mt-3 text-surface-700">Ele pode ter sido excluído. Volte para a lista e escolha outro.</p>
      <Link href="/admin" className="mt-8 inline-flex items-center gap-2 bg-brand px-5 py-3 font-semibold text-paper hover:bg-primary-emphasis">
        <SquaresFour size={18} aria-hidden />
        Voltar ao painel
      </Link>
    </div>
  );
}
