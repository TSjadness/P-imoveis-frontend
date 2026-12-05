"use client";

import { Lightning } from "@phosphor-icons/react";

interface DemoAccessCardProps {
  email: string;
  password: string;
  /** Só preenche e-mail e senha, deixando o formulário pronto (feito pelo LoginForm). */
  onFill: () => void;
  busy?: boolean;
}

function CredentialRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-ink/15 py-3 last:border-b-0">
      <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-surface-700">{label}</p>
      <p className="mt-0.5 select-all break-all font-mono text-sm font-medium text-ink">{value}</p>
    </div>
  );
}

/**
 * Seção "Acesso demo" do login (abaixo do botão "Entrar no painel"). Só é renderizada com DEMO_MODE=true: as credenciais
 * vêm do servidor e são da conta EXCLUSIVA de demonstração. "Preencher automaticamente" só preenche; quem entra é o botão "Entrar no painel".
 */
export function DemoAccessCard({ email, password, onFill, busy }: DemoAccessCardProps) {
  return (
    <section aria-labelledby="demo-access-title" className="mt-10 border border-ink/25 bg-paper">
      <h2
        id="demo-access-title"
        className="flex items-center gap-2 bg-ipe px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink"
      >
        <Lightning size={14} weight="fill" aria-hidden />
        Acesso demo
      </h2>
      <div className="px-4">
        <CredentialRow label="E-mail" value={email} />
        <CredentialRow label="Senha" value={password} />
      </div>
      <div className="border-t border-ink/15 p-4">
        <button
          type="button"
          onClick={onFill}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 bg-accent px-4 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-70"
        >
          <Lightning size={18} weight="fill" aria-hidden />
          Preencher automaticamente
        </button>
        <p className="mt-3 text-xs leading-relaxed text-surface-700">
          Conta exclusiva de demonstração: os dados são públicos e podem ser reiniciados. Não é o acesso do corretor.
        </p>
      </div>
    </section>
  );
}
