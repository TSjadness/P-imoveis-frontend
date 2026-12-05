"use client";

import { ArrowUpRight, List, WhatsappLogo, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "primereact/sidebar";
import { Suspense, useState, type ReactNode } from "react";

import { FavoritesLink } from "@/components/favorites/favorites-link";

import { CAPTURE_LINK, MAIN_NAV } from "./site-nav";

interface SiteHeaderProps {
  brand: ReactNode;
  whatsappHref: string;
  phone: string;
  serviceHours: string;
}

function MainNavList({ pathname }: { pathname: string | null }) {
  const isActive = (href: string) => pathname !== null && href.split("?")[0] === pathname && !href.includes("?");
  return (
    <ul className="flex items-center gap-8 font-mono text-xs font-medium uppercase tracking-[0.08em]">
      {MAIN_NAV.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            className="relative py-2 text-paper/85 transition-colors hover:text-accent-light aria-[current=page]:text-accent-light after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ActiveMainNavList() {
  return <MainNavList pathname={usePathname()} />;
}

/**
 * Header Tinta (sempre escuro: o hero e o rodapé também são), com fio de 1px embaixo, navegação em mono e botão Sol.
 * Menu mobile: tela Tinta com links gigantes numerados.
 */
export function SiteHeader({ brand, whatsappHref, phone, serviceHours }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header style={{ viewTransitionName: "site-header" }} className="sticky top-0 z-40 border-b border-paper/10 bg-ink text-paper">
      <div className="container-editorial flex h-16 items-center justify-between gap-6 md:h-[4.5rem]">
        {brand}

        <nav aria-label="Principal" className="hidden lg:block">
          {/* usePathname() fica em Suspense: fora dele bloqueia o prerender de rotas com parâmetros novos. */}
          <Suspense fallback={<MainNavList pathname={null} />}>
            <ActiveMainNavList />
          </Suspense>
        </nav>

        <div className="flex items-center gap-2">
          <FavoritesLink onDark />
          <Link
            href={CAPTURE_LINK.href}
            className="hidden h-11 items-center gap-1.5 bg-accent px-4 text-sm font-semibold text-ink transition-colors hover:bg-paper md:inline-flex"
          >
            {CAPTURE_LINK.label}
            <ArrowUpRight size={16} weight="bold" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex size-11 items-center justify-center text-paper hover:bg-paper/10 lg:hidden"
            aria-label="Abrir menu"
            aria-expanded={menuOpen}
          >
            <List size={28} aria-hidden />
          </button>
        </div>
      </div>

      <Sidebar
        visible={menuOpen}
        onHide={() => setMenuOpen(false)}
        position="right"
        blockScroll
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        pt={{ root: { className: "h-full w-[min(100vw,28rem)] border-0 bg-ink text-paper shadow-none" } }}
        content={() => (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-paper/15 px-5 pt-4 pb-3">
              <span className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-paper/70">Menu</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex size-11 items-center justify-center hover:bg-paper/10"
                aria-label="Fechar menu"
              >
                <X size={24} aria-hidden />
              </button>
            </div>
            <div className="flex flex-1 flex-col overflow-y-auto px-5 pb-8">
              <nav aria-label="Principal (celular)">
                <ul>
                  {[...MAIN_NAV, CAPTURE_LINK].map((item, i) => (
                    <li key={item.href} className="border-b border-paper/15">
                      <Link
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className="group flex items-baseline gap-4 py-4 transition-colors hover:text-accent-light"
                      >
                        <span className="font-mono text-xs tabular-nums text-paper/60">{String(i + 1).padStart(2, "0")}</span>
                        <span className="flex-1 font-display text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold leading-none tracking-[-0.03em]">{item.label}</span>
                        <ArrowUpRight size={20} aria-hidden className="text-accent-light transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-auto space-y-3 pt-10">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-accent px-4 py-4 text-base font-semibold text-ink transition-colors hover:bg-paper"
                >
                  <WhatsappLogo size={22} weight="fill" aria-hidden />
                  Conversar no WhatsApp
                </a>
                <p className="font-mono text-xs uppercase tracking-[0.06em] text-paper/70">{phone}</p>
                <p className="text-sm text-paper/70">{serviceHours}</p>
              </div>
            </div>
          </div>
        )}
      />
    </header>
  );
}
