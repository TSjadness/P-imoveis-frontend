"use client";

import { ArrowSquareOut, Buildings, ChatCircleText, MagnifyingGlass, Plus, SignOut, Tray } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState, useTransition, type ComponentType, type KeyboardEvent } from "react";

import { searchAdmin, type AdminSearchHit } from "@/app/admin/actions/search";
import { logout } from "@/app/admin/login/actions";
import { normalizeText } from "@/lib/data/query/property-query";
import { cn } from "@/lib/utils";

import { ADMIN_NAV } from "./admin-nav";

interface Item {
  id: string;
  group: "Ir para" | "Ações" | "Imóveis" | "Mensagens" | "Captações";
  label: string;
  hint?: string;
  icon: ComponentType<{ size?: number; "aria-hidden"?: boolean; className?: string }>;
  run: () => void;
}

const KIND_ICON = { imovel: Buildings, mensagem: ChatCircleText, captacao: Tray } as const;
const KIND_GROUP = { imovel: "Imóveis", mensagem: "Mensagens", captacao: "Captações" } as const;

/**
 * Paleta de comandos do painel (Ctrl+K / ⌘K): ir para uma seção, criar um imóvel ou achar um imóvel, mensagem ou
 * captação pelo nome. Usa <dialog> nativo (foco preso, Esc e fundo vêm do navegador) e o padrão ARIA de combobox.
 */
export function CommandPalette() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<AdminSearchHit[]>([]);
  const [active, setActive] = useState(0);
  const [, startTransition] = useTransition();

  const trimmed = query.trim();
  const searching = trimmed.length >= 2;

  function open() {
    dialogRef.current?.showModal();
    inputRef.current?.focus();
  }

  function close() {
    dialogRef.current?.close();
  }

  // Atalho global: Ctrl+K (Windows/Linux) ou ⌘K (macOS).
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialogRef.current?.open) dialogRef.current.close();
        else dialogRef.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Busca no servidor com um pequeno atraso (não consulta a cada tecla).
  useEffect(() => {
    if (!searching) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const result = await searchAdmin(trimmed);
        if (!cancelled) setHits(result);
      } catch {
        if (!cancelled) setHits([]);
      }
    }, 200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [trimmed, searching]);

  const items = useMemo<Item[]>(() => {
    const go = (href: string) => () => router.push(href);
    const nav: Item[] = ADMIN_NAV.map((n) => ({ id: `nav-${n.href}`, group: "Ir para", label: n.label, icon: n.icon, run: go(n.href) }));
    const actions: Item[] = [
      { id: "new-property", group: "Ações", label: "Novo imóvel", icon: Plus, run: go("/admin/imoveis/novo") },
      {
        id: "open-site",
        group: "Ações",
        label: "Ver o site",
        hint: "abre em nova aba",
        icon: ArrowSquareOut,
        run: () => window.open("/", "_blank", "noopener,noreferrer"),
      },
      {
        id: "logout",
        group: "Ações",
        label: "Sair do painel",
        icon: SignOut,
        run: () => startTransition(() => logout()),
      },
    ];
    const needle = normalizeText(trimmed);
    const commands = [...nav, ...actions].filter((c) => !needle || normalizeText(c.label).includes(needle));
    const found: Item[] = searching
      ? hits.map((h) => ({ id: `${h.kind}-${h.id}`, group: KIND_GROUP[h.kind], label: h.title, hint: h.subtitle, icon: KIND_ICON[h.kind], run: go(h.href) }))
      : [];
    return [...commands, ...found];
  }, [trimmed, searching, hits, router]);

  const current = Math.min(active, Math.max(items.length - 1, 0));

  /** Fecha a paleta e executa o comando. */
  function activate(item: Item | undefined) {
    if (!item) return;
    close();
    item.run();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      setActive((current + delta + items.length) % Math.max(items.length, 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      activate(items[current]);
    }
  }

  let lastGroup = "";
  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Abrir a busca e os comandos (Ctrl+K)"
        className="inline-flex items-center gap-2 rounded-sm border border-surface-300 px-3 py-2 text-sm text-surface-700 transition-colors hover:border-ink hover:text-ink"
      >
        <MagnifyingGlass size={18} aria-hidden />
        <span className="hidden md:inline">Buscar…</span>
        <kbd className="hidden rounded-xs border border-surface-300 px-1.5 py-0.5 font-sans text-[0.7rem] text-surface-600 md:inline">Ctrl K</kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Busca e comandos"
        onClose={() => {
          setQuery("");
          setHits([]);
          setActive(0);
        }}
        onClick={(event) => {
          // Clique no fundo (fora da caixa) fecha.
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto mt-[12vh] w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-sm border border-ink/10 bg-paper p-0 text-ink shadow-[0_40px_80px_-30px_rgba(28,26,23,0.6)] backdrop:bg-ink/50"
      >
        <div className="flex items-center gap-3 border-b hairline px-4">
          <MagnifyingGlass size={20} aria-hidden className="shrink-0 text-surface-600" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={items[current] ? `${listId}-${items[current].id}` : undefined}
            aria-label="Buscar imóveis, mensagens, captações ou comandos"
            placeholder="Buscar imóvel, mensagem, captação ou comando…"
            autoComplete="off"
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-surface-500"
          />
          <kbd className="shrink-0 rounded-xs border border-surface-300 px-1.5 py-0.5 text-[0.7rem] text-surface-600">Esc</kbd>
        </div>

        <ul id={listId} role="listbox" aria-label="Resultados" className="max-h-[min(24rem,55vh)] overflow-y-auto py-2">
          {items.length === 0 && (
            <li role="presentation" className="px-4 py-8 text-center text-sm text-surface-700">
              {searching ? "Nada encontrado para essa busca." : "Digite para buscar."}
            </li>
          )}
          {items.map((item, index) => {
            const heading = item.group !== lastGroup;
            lastGroup = item.group;
            const Icon = item.icon;
            return (
              <li key={item.id} role="presentation">
                {heading && <p className="px-4 pb-1 pt-3 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-color">{item.group}</p>}
                <div
                  id={`${listId}-${item.id}`}
                  role="option"
                  aria-selected={index === current}
                  onPointerMove={() => setActive(index)}
                  onClick={() => activate(item)}
                  className={cn("flex cursor-pointer items-center gap-3 px-4 py-2.5", index === current ? "bg-primary-50" : "hover:bg-surface-50")}
                >
                  <Icon size={20} aria-hidden className="shrink-0 text-surface-700" />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="hidden max-w-[45%] truncate text-sm text-surface-600 sm:block">{item.hint}</span>}
                </div>
              </li>
            );
          })}
        </ul>
      </dialog>
    </>
  );
}
