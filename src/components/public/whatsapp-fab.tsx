"use client";

import { WhatsappLogo } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/**
 * Botão flutuante de WhatsApp, discreto: um disco Tinta com o ícone em Cacto que só aparece depois de um pouco de rolagem
 * (no topo o hero já tem os próprios atalhos). No hover/foco vira uma pílula com "Fale comigo" (largura animada, só
 * compositor-friendly) e o fundo muda para Cacto. Na página de detalhe do imóvel, o celular já tem a barra fixa de contato,
 * então o botão some abaixo de `lg`. Movimento reduzido: sem transições.
 */
function FabLink({ href, onPropertyPage }: { href: string; onPropertyPage: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const visible = scrolled || focused;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp (abre em nova aba)"
      style={{ viewTransitionName: "site-fab" }}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className={cn(
        "group fixed bottom-4 right-4 z-30 flex h-12 items-center rounded-full border border-paper/20 bg-ink pl-3.5 pr-3.5 text-paper",
        "shadow-[0_10px_28px_-10px_rgb(17_17_19/0.55)] transition-[opacity,transform,background-color,border-color] duration-500 ease-editorial motion-reduce:transition-none",
        "hover:border-cacto hover:bg-cacto hover:text-ink focus-visible:border-cacto focus-visible:bg-cacto focus-visible:text-ink",
        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-strong md:bottom-6 md:right-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        onPropertyPage && "max-lg:hidden",
      )}
    >
      <WhatsappLogo size={24} weight="fill" aria-hidden className="shrink-0 text-cacto transition-colors duration-300 group-hover:text-ink group-focus-visible:text-ink" />
      <span
        aria-hidden
        className="hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-[max-width,opacity,margin] duration-500 ease-editorial group-hover:ml-2.5 group-hover:max-w-32 group-hover:opacity-100 group-focus-visible:ml-2.5 group-focus-visible:max-w-32 group-focus-visible:opacity-100 motion-reduce:transition-none md:inline"
      >
        Fale comigo
      </span>
    </a>
  );
}

function RouteAwareFab({ href }: { href: string }) {
  return <FabLink href={href} onPropertyPage={/^\/imoveis\/[^/]+$/.test(usePathname())} />;
}

/** usePathname() em Suspense para não bloquear o prerender de rotas com parâmetros novos. */
export function WhatsAppFab({ href }: { href: string }) {
  return (
    <Suspense fallback={null}>
      <RouteAwareFab href={href} />
    </Suspense>
  );
}
