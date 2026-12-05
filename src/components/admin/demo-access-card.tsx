"use client";

import { Check, Copy, Lightning } from "@phosphor-icons/react";
import { useState } from "react";

import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

interface DemoAccessCardProps {
  email: string;
  password: string;
  /** Preenche o formulário e entra (feito pelo LoginForm). */
  onAccess: () => void;
  busy?: boolean;
}

/** Copia com a Clipboard API; sem ela (HTTP, navegadores antigos) usa um <textarea> temporário. */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Permissão negada: tenta o plano B.
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.cssText =
      "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function CopyRow({
  label,
  value,
  done,
}: {
  label: string;
  value: string;
  /** Aviso após copiar, no gênero certo ("E-mail copiado", "Senha copiada"). */ done: string;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (await copyText(value)) {
      setCopied(true);
      toast.success({ title: done, life: 2500 });
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error({
        title: "Não foi possível copiar",
        description: "Selecione o texto e copie manualmente.",
      });
    }
  }

  return (
    <div className="flex items-center gap-3 border-b border-ink/15 py-3 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[0.68rem] font-medium uppercase tracking-[0.08em] text-surface-700">
          {label}
        </p>
        <p className="mt-0.5 select-all break-all font-mono text-sm font-medium text-ink">
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`Copiar ${label.toLowerCase()}`}
        className={cn(
          "inline-flex h-9 shrink-0 items-center gap-1.5 border px-3 text-sm font-semibold transition-colors",
          copied
            ? "border-cacto-strong bg-cacto-strong text-paper"
            : "border-ink/25 bg-paper text-ink hover:bg-ink hover:text-paper",
        )}
      >
        {copied ? (
          <Check size={16} weight="bold" aria-hidden />
        ) : (
          <Copy size={16} aria-hidden />
        )}
        {copied ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

/**
 * Seção "Acesso demo" do login (abaixo do botão "Entrar no painel"). Só é renderizada com DEMO_MODE=true: as credenciais
 * vêm do servidor e são da conta EXCLUSIVA de demonstração. "Acessar demonstração" preenche e autentica de uma vez.
 */
export function DemoAccessCard({ email, password, onAccess, busy }: DemoAccessCardProps) {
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
        <CopyRow label="E-mail" value={email} done="E-mail copiado" />
        <CopyRow label="Senha" value={password} done="Senha copiada" />
      </div>
      <div className="border-t border-ink/15 p-4">
        <button
          type="button"
          onClick={onAccess}
          disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 bg-accent px-4 py-3 font-semibold text-ink transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-wait disabled:opacity-70"
        >
          <Lightning size={18} weight="fill" aria-hidden />
          {busy ? "Entrando…" : "Acessar demonstração"}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-surface-700">
          Conta exclusiva de demonstração: os dados são públicos e podem ser reiniciados. Não é o acesso do corretor.
        </p>
      </div>
    </section>
  );
}
