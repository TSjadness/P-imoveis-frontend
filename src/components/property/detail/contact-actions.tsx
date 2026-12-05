"use client";

import { EnvelopeSimple, Phone, ShareNetwork, WhatsappLogo } from "@phosphor-icons/react";

import { FavoriteButton } from "@/components/favorites/favorite-button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export interface ContactLinks {
  whatsappHref: string;
  phoneHref: string;
  emailHref: string;
  shareUrl: string;
  shareTitle: string;
  propertyId: string;
  /** Mostra o atalho "Simular financiamento" (só imóveis à venda). */
  canSimulate: boolean;
}

/** Compartilha com a Web Share API ou, sem suporte, copia o link. */
function useShare({ shareUrl, shareTitle }: Pick<ContactLinks, "shareUrl" | "shareTitle">) {
  return async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success({ title: "Link copiado", description: "Agora é só colar onde quiser." });
    } catch {
      toast.error({ title: "Não foi possível copiar", description: shareUrl });
    }
  };
}

const secondary =
  "inline-flex items-center justify-center gap-2 rounded-sm border border-surface-300 bg-paper px-3 py-3 text-sm font-semibold transition-colors hover:border-ink";

/** Ações do card de preço (desktop). */
export function ContactActions(links: ContactLinks) {
  const share = useShare(links);
  return (
    <div className="flex flex-col gap-2">
      <a
        href={links.whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-accent px-5 py-4 text-lg font-semibold text-ink transition-colors hover:bg-ink hover:text-paper"
      >
        <WhatsappLogo size={24} weight="fill" aria-hidden />
        Tenho interesse
      </a>
      <div className="grid grid-cols-4 gap-2">
        <a href={links.phoneHref} className={secondary}>
          <Phone size={18} aria-hidden />
          Ligar
        </a>
        <a href={links.emailHref} className={secondary}>
          <EnvelopeSimple size={18} aria-hidden />
          E-mail
        </a>
        <button type="button" onClick={share} className={secondary}>
          <ShareNetwork size={18} aria-hidden />
          Enviar
        </button>
        <FavoriteButton propertyId={links.propertyId} title={links.shareTitle} variant="label" className="px-2" />
      </div>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
        <a href="#visita" className="text-accent-strong underline-offset-4 hover:underline">
          Agendar uma visita
        </a>
        {links.canSimulate && (
          <a href="#financiamento" className="text-accent-strong underline-offset-4 hover:underline">
            Simular financiamento
          </a>
        )}
      </p>
    </div>
  );
}

/** Barra fixa inferior no celular. */
export function MobileContactBar({ links, priceLabel, className }: { links: ContactLinks; priceLabel: string; className?: string }) {
  const share = useShare(links);
  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 border-t hairline bg-paper px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 lg:hidden",
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <p className="mr-auto min-w-0">
          <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-muted-color">Valor</span>
          <span className="block truncate font-mono text-lg font-semibold leading-tight">{priceLabel}</span>
        </p>
        <a href={links.phoneHref} className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-surface-300" aria-label="Ligar">
          <Phone size={20} aria-hidden />
        </a>
        <FavoriteButton
          propertyId={links.propertyId}
          title={links.shareTitle}
          className="size-11 shrink-0 rounded-sm border border-surface-300 shadow-none"
        />
        <button
          type="button"
          onClick={share}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm border border-surface-300"
          aria-label="Compartilhar"
        >
          <ShareNetwork size={20} aria-hidden />
        </button>
        <a
          href={links.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-sm bg-brand px-3.5 font-semibold text-paper"
          aria-label="Tenho interesse: conversar no WhatsApp"
        >
          <WhatsappLogo size={22} weight="fill" aria-hidden />
          <span aria-hidden>
            <span className="max-[400px]:hidden">Tenho i</span>
            <span className="min-[401px]:hidden">I</span>nteresse
          </span>
        </a>
      </div>
    </div>
  );
}
