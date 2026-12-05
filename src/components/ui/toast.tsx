"use client";

import type { createToaster } from "@skeletonlabs/skeleton-react";
import { lazy, Suspense, useEffect, useState } from "react";

import type { ToasterPosition } from "./toast-host";

/**
 * Avisos (Toast do Skeleton UI) com uma API imperativa simples:
 *   toast.success({ title, description })   toast.error({ title, description })
 * Um único <Toaster /> fica no layout. O código pesado (toast-host.tsx) só é baixado quando o navegador está ocioso,
 * para não pesar no carregamento das páginas; avisos disparados antes disso ficam numa fila e saem quando ele monta.
 */

interface ToastInput {
  title: string;
  description?: string;
  /** Tempo na tela, em ms. */
  life?: number;
}

export type Toaster = ReturnType<typeof createToaster>;

const ToastHost = lazy(() => import("./toast-host"));

let instance: Toaster | null = null;
let queue: Array<(toaster: Toaster) => void> = [];

/** Usado pelo ToastHost: registra o toaster ativo e despeja a fila. Devolve a função de limpeza. */
export function registerToaster(toaster: Toaster): () => void {
  instance = toaster;
  const pending = queue;
  queue = [];
  pending.forEach((fn) => fn(toaster));
  return () => {
    if (instance === toaster) instance = null;
  };
}

/** Preenchido pelo <Toaster /> montado: pede o carregamento imediato do host. */
let wake: (() => void) | null = null;

function dispatch(fn: (toaster: Toaster) => void) {
  if (instance) {
    fn(instance);
    return;
  }
  queue.push(fn);
  wake?.();
}

const DEFAULT_LIFE = 4000;

export const toast = {
  success: ({ title, description, life = DEFAULT_LIFE }: ToastInput) =>
    dispatch((t) => t.success({ title, description, duration: life })),
  info: ({ title, description, life = DEFAULT_LIFE }: ToastInput) =>
    dispatch((t) => t.info({ title, description, duration: life })),
  error: ({ title, description, life = DEFAULT_LIFE }: ToastInput) =>
    dispatch((t) => t.error({ title, description, duration: life })),
};

export function Toaster({ position = "bottom-center" }: { position?: ToasterPosition }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => setReady(true);
    // Um aviso enfileirado (ação rápida do usuário) carrega o host na hora.
    wake = load;
    // Fora isso, espera o navegador ficar ocioso (no máximo 2 s) para não competir com o carregamento da página.
    const timer = window.setTimeout(load, queue.length > 0 ? 0 : 2000);
    const idle = "requestIdleCallback" in window ? window.requestIdleCallback(load, { timeout: 2000 }) : null;
    return () => {
      wake = null;
      window.clearTimeout(timer);
      if (idle !== null) window.cancelIdleCallback(idle);
    };
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <ToastHost position={position} />
    </Suspense>
  );
}
