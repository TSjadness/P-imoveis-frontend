"use client";

import PrimeReact, { addLocale, PrimeReactProvider, type APIOptions } from "primereact/api";
import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

import { brandPassThrough } from "@/lib/prime/brand-pt";
import { ptBR } from "@/lib/prime/locale-pt-br";

addLocale("pt-BR", ptBR);
// As funções de texto da Prime (localeOption) leem este valor GLOBAL, e o provider só o define depois do primeiro
// render. Sem isto o servidor renderiza em inglês ("Previous Page") e o navegador em português: hydration mismatch.
PrimeReact.locale = "pt-BR";

/**
 * PrimeReact 10 (MIT) em modo unstyled, com o preset Tailwind oficial + ajustes de marca.
 * mergeProps: true + twMerge → o `pt` passado em cada componente se soma ao global e vence conflitos.
 */
const value: Partial<APIOptions> = {
  unstyled: true,
  pt: brandPassThrough,
  ptOptions: { mergeSections: true, mergeProps: true, classNameMergeFunction: twMerge },
  locale: "pt-BR",
  ripple: false,
  cssTransition: true,
  hideOverlaysOnDocumentScrolling: false,
};

export function PrimeProvider({ children }: { children: ReactNode }) {
  return <PrimeReactProvider value={value}>{children}</PrimeReactProvider>;
}
