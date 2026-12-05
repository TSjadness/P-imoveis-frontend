"use client";

import { ArrowSquareOut, CaretDoubleLeft, Info, List, Moon, SignOut, Sun, X } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sidebar } from "primereact/sidebar";
import { Suspense, useEffect, useState, type ReactNode } from "react";

import { logout } from "@/app/admin/login/actions";
import { Toaster } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { ADMIN_NAV, isNavActive } from "./admin-nav";
import { CommandPalette } from "./command-palette";

const COLLAPSE_KEY = "admin:sidebar-collapsed";
/** Tema do painel ("dark" | "light"), guardado só neste navegador. O script do layout aplica antes da pintura. */
export const THEME_KEY = "admin:theme";

/** Links do menu. `pathname` null = ainda sem URL (fallback do prerender): nenhum item ativo. */
function NavLinksView({ pathname, collapsed, onNavigate }: { pathname: string | null; collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {ADMIN_NAV.map((item) => {
        const active = pathname !== null && isNavActive(item, pathname);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-sm px-3 py-2.5 text-[0.95rem] transition-colors",
                active ? "bg-paper/12 font-semibold text-paper" : "text-paper/75 hover:bg-paper/8 hover:text-paper",
                collapsed && "justify-center px-0",
              )}
            >
              <Icon size={22} weight={active ? "fill" : "regular"} aria-hidden className={cn("shrink-0", active && "text-accent-light")} />
              <span className={cn(collapsed && "sr-only")}>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavLinks(props: { collapsed?: boolean; onNavigate?: () => void }) {
  return <NavLinksView pathname={usePathname()} {...props} />;
}

/*
 * usePathname() bloqueia o prerender do shell (Cache Components) em rotas com parâmetros novos:
 * as partes que dependem da URL ficam em <Suspense>, com uma versão neutra como fallback.
 */
function NavLinks(props: { collapsed?: boolean; onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavLinksView pathname={null} {...props} />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

function CurrentSectionTitle() {
  const pathname = usePathname();
  return <>{ADMIN_NAV.find((item) => isNavActive(item, pathname))?.label ?? "Painel"}</>;
}

function LogoutButton({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <form action={logout}>
      <button
        type="submit"
        title={collapsed ? "Sair" : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-[0.95rem] transition-colors",
          collapsed && "justify-center px-0",
          className,
        )}
      >
        <SignOut size={22} aria-hidden className="shrink-0" />
        <span className={cn(collapsed && "sr-only")}>Sair</span>
      </button>
    </form>
  );
}

/** Moldura do painel: sidebar recolhível (desktop), drawer (mobile) e topbar com "Ver site" e sair. */
export function AdminShell({ siteName, user, demo = false, children }: { siteName: string; user: ReactNode; demo?: boolean; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dark, setDark] = useState(false);

  // O <body> é quem leva o atributo (os overlays da Prime também ficam sob ele). Sai ao deixar o painel.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage após a hidratação
      setDark(localStorage.getItem(THEME_KEY) === "dark");
    } catch {
      /* armazenamento indisponível */
    }
    return () => document.body.removeAttribute("data-admin-theme");
  }, []);

  useEffect(() => {
    if (dark) document.body.setAttribute("data-admin-theme", "dark");
    else document.body.removeAttribute("data-admin-theme");
  }, [dark]);

  function toggleTheme() {
    setDark((value) => {
      try {
        localStorage.setItem(THEME_KEY, value ? "light" : "dark");
      } catch {
        /* armazenamento indisponível */
      }
      return !value;
    });
  }

  // Preferência do usuário (só conveniência local; o painel funciona sem ela).
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- leitura única do localStorage após a hidratação
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* armazenamento indisponível */
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((value) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, value ? "0" : "1");
      } catch {
        /* armazenamento indisponível */
      }
      return !value;
    });
  }

  return (
    <div className="flex min-h-dvh bg-surface-100">
      <a href="#admin-conteudo" className="skip-link">
        Pular para o conteúdo
      </a>

      {/* Sidebar desktop */}
      <aside
        aria-label="Menu do painel"
        style={{ viewTransitionName: "admin-sidebar" }}
        className={cn(
          "tokens-light sticky top-0 hidden h-dvh shrink-0 flex-col bg-ink text-paper transition-[width] duration-300 lg:flex",
          collapsed ? "w-[4.5rem]" : "w-64",
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-paper/10", collapsed ? "justify-center" : "px-5")}>
          <Link href="/admin" className="truncate font-display text-lg" title={siteName}>
            {collapsed ? siteName.charAt(0) : siteName}
          </Link>
        </div>
        <nav aria-label="Seções do painel" className="flex-1 overflow-y-auto px-3 py-5">
          <NavLinks collapsed={collapsed} />
        </nav>
        <div className="space-y-1 border-t border-paper/10 px-3 py-4">
          <LogoutButton collapsed={collapsed} className="text-paper/75 hover:bg-paper/8 hover:text-paper" />
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-pressed={collapsed}
            aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
            className={cn(
              "flex w-full items-center gap-3 rounded-sm px-3 py-2.5 text-sm text-paper/60 transition-colors hover:bg-paper/8 hover:text-paper",
              collapsed && "justify-center px-0",
            )}
          >
            <CaretDoubleLeft size={20} aria-hidden className={cn("shrink-0 transition-transform", collapsed && "rotate-180")} />
            <span className={cn(collapsed && "sr-only")}>Recolher</span>
          </button>
        </div>
      </aside>

      {/* Drawer mobile */}
      <Sidebar
        visible={drawerOpen}
        onHide={() => setDrawerOpen(false)}
        position="left"
        blockScroll
        role="dialog"
        aria-modal="true"
        aria-label="Menu do painel"
        pt={{ root: { className: "tokens-light h-full w-72 max-w-[85vw] border-0 bg-ink text-paper shadow-none" } }}
        content={() => (
          <div className="flex h-full flex-col">
            <div className="flex h-16 items-center justify-between border-b border-paper/10 px-5">
              <span className="truncate font-display text-lg">{siteName}</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Fechar menu"
                className="inline-flex size-10 items-center justify-center rounded-full hover:bg-paper/10"
              >
                <X size={22} aria-hidden />
              </button>
            </div>
            <nav aria-label="Seções do painel" className="flex-1 overflow-y-auto px-3 py-5">
              <NavLinks onNavigate={() => setDrawerOpen(false)} />
            </nav>
            <div className="border-t border-paper/10 px-3 py-4">
              <LogoutButton className="text-paper/75 hover:bg-paper/8 hover:text-paper" />
            </div>
          </div>
        )}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          style={{ viewTransitionName: "admin-topbar" }}
          className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b hairline bg-paper px-4 sm:px-6"
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Abrir menu"
            aria-expanded={drawerOpen}
            className="inline-flex size-10 items-center justify-center rounded-sm hover:bg-surface-100 lg:hidden"
          >
            <List size={24} aria-hidden />
          </button>
          <p className="truncate font-display text-xl">
            <Suspense fallback="Painel">
              <CurrentSectionTitle />
            </Suspense>
          </p>
          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <CommandPalette />
            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={dark}
              aria-label={dark ? "Mudar para o tema claro" : "Mudar para o tema escuro"}
              title={dark ? "Tema claro" : "Tema escuro"}
              className="group relative inline-flex size-10 items-center justify-center overflow-hidden border border-surface-400 transition-colors hover:border-ink hover:bg-surface-100"
            >
              <Sun size={20} aria-hidden className={cn("absolute transition-[opacity,transform] duration-300", dark ? "translate-y-0 rotate-0 opacity-100" : "-translate-y-4 -rotate-45 opacity-0")} />
              <Moon size={20} aria-hidden className={cn("absolute transition-[opacity,transform] duration-300", dark ? "translate-y-4 rotate-45 opacity-0" : "translate-y-0 rotate-0 opacity-100")} />
            </button>
            <div className="hidden text-sm text-surface-700 sm:block">{user}</div>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-surface-400 px-3 py-2 text-sm font-semibold transition-colors hover:border-ink hover:bg-surface-100"
            >
              <ArrowSquareOut size={18} aria-hidden />
              Ver site
            </a>
          </div>
        </header>

        <main id="admin-conteudo" tabIndex={-1} className="flex-1 px-4 py-8 focus:outline-none sm:px-6 lg:px-10">
          {demo && (
            <p role="note" className="mx-auto mb-6 flex max-w-7xl items-center gap-3 border-l-4 border-ipe bg-paper px-4 py-2.5 text-sm">
              <Info size={18} aria-hidden className="shrink-0" />
              <span>
                <strong className="font-mono text-xs uppercase tracking-[0.08em]">Modo demonstração</strong>
                <span className="text-surface-700"> — os dados podem ser reiniciados.</span>
              </span>
            </p>
          )}
          {children}
        </main>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}
