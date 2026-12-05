"use client";

import { useSyncExternalStore } from "react";

/**
 * Favoritos do visitante: só ids de imóveis, guardados no navegador (localStorage). Não há conta nem servidor:
 * nada sai do aparelho, e por isso não é preciso aviso de privacidade além do que já existe.
 * `useSyncExternalStore` mantém todos os botões/contadores da página (e das outras abas) sincronizados e evita
 * hydration mismatch: o servidor renderiza "sem favoritos" e o navegador atualiza em seguida.
 */

const STORAGE_KEY = "lf:favoritos";
const MAX_FAVORITES = 30;
const EMPTY: readonly string[] = [];

let snapshot: readonly string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string").slice(0, MAX_FAVORITES) : [];
  } catch {
    return [];
  }
}

function emit() {
  listeners.forEach((listener) => listener());
}

function write(next: readonly string[]) {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Armazenamento bloqueado (modo privado): os favoritos valem só até fechar a página.
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    snapshot = read();
    emit();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): readonly string[] {
  if (!loaded) {
    snapshot = read();
    loaded = true;
  }
  return snapshot;
}

const noopSubscribe = () => () => {};

export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  // false no servidor e na hidratação; true depois. Evita mostrar "nenhum favorito" por um instante.
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  return {
    ids,
    ready,
    count: ids.length,
    has: (id: string) => ids.includes(id),
    /** Alterna e devolve `true` se o imóvel passou a ser favorito. */
    toggle(id: string): boolean {
      const current = getSnapshot();
      if (current.includes(id)) {
        write(current.filter((x) => x !== id));
        return false;
      }
      write([id, ...current].slice(0, MAX_FAVORITES));
      return true;
    },
    remove: (id: string) => write(getSnapshot().filter((x) => x !== id)),
    removeMany: (remove: readonly string[]) => write(getSnapshot().filter((x) => !remove.includes(x))),
    clear: () => write(EMPTY),
  };
}
