"use client";

import { Tabs } from "@skeletonlabs/skeleton-react";
import {
  Children,
  Fragment,
  isValidElement,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";

export interface AppTab {
  id: string;
  /** Texto (ou nó) do botão da aba. */
  label: ReactNode;
  content: ReactNode;
}

interface AppTabsProps {
  /** Use `tabs` OU filhos <AppTabPanel id label>. */
  tabs?: AppTab[];
  children?: ReactNode;
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  /** "rail" = coluna de navegação à esquerda a partir de `lg` (configurações); "bar" = abas horizontais (padrão). */
  variant?: "bar" | "rail";
}

const LG = "(min-width: 1024px)";
function subscribeLg(callback: () => void) {
  const query = window.matchMedia(LG);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
const isLg = () => window.matchMedia(LG).matches;

/** Marcador: o AppTabs lê as props (id, label) e o conteúdo; este componente em si não renderiza nada. */
export function AppTabPanel(props: {
  id: string;
  label: ReactNode;
  children: ReactNode;
}): null {
  void props;
  return null;
}

function fromChildren(children: ReactNode): AppTab[] {
  return Children.toArray(children)
    .filter(
      (
        child,
      ): child is ReactElement<{
        id: string;
        label: ReactNode;
        children: ReactNode;
      }> => isValidElement(child),
    )
    .map((child) => ({
      id: child.props.id,
      label: child.props.label,
      content: child.props.children,
    }));
}

/**
 * Abas do admin (Tabs do Skeleton UI, que usa Zag.js: setas, Home/End, role="tablist"/"tab"/"tabpanel").
 * Todos os painéis ficam montados (o inativo só fica `hidden`): assim os formulários não perdem o que foi digitado
 * ao trocar de aba, e o react-hook-form continua enxergando todos os campos.
 */
export function AppTabs({
  tabs: tabsProp,
  children,
  activeIndex,
  onActiveIndexChange,
  variant = "bar",
}: AppTabsProps) {
  const tabs = tabsProp ?? fromChildren(children);
  // Sem hydration mismatch: o servidor sempre renderiza horizontal; o cliente troca para vertical em telas largas.
  const wide = useSyncExternalStore(subscribeLg, isLg, () => false);
  const rail = variant === "rail";
  const vertical = rail && wide;
  const value = tabs[activeIndex]?.id ?? tabs[0]?.id;

  return (
    <Tabs
      orientation={vertical ? "vertical" : "horizontal"}
      className={rail ? "lg:flex lg:items-stretch" : undefined}
      value={value}
      onValueChange={(details) => {
        const index = tabs.findIndex((t) => t.id === details.value);
        if (index >= 0) onActiveIndexChange(index);
      }}
    >
      <Tabs.List
        className={
          rail
            ? "m-0 gap-0 overflow-x-auto border-b border-ink/25 bg-paper p-0 [scrollbar-width:none] lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r lg:py-2"
            : "m-0 gap-0 overflow-x-auto border-b border-ink/25 bg-paper p-0 px-2 [scrollbar-width:thin] sm:px-4"
        }
      >
        {/* A key fica no Fragment: o React 19 avisa (em dev) quando o Skeleton lê `props.key` de um Tabs.Trigger/Content. */}
        {tabs.map((tab) => (
          <Fragment key={tab.id}>
            <Tabs.Trigger
              value={tab.id}
              className={(rail
                ? [
                    "relative h-auto shrink-0 justify-start rounded-none border-0 border-b-4 border-transparent bg-transparent px-4 py-3.5 text-left text-[0.95rem] font-medium",
                    "whitespace-nowrap text-surface-700 transition-colors hover:bg-surface-100 hover:text-ink",
                    "focus-visible:-outline-offset-2 data-[selected]:border-accent data-[selected]:bg-surface-100 data-[selected]:font-semibold data-[selected]:text-ink",
                    "lg:w-full lg:whitespace-normal lg:border-b-0 lg:border-l-4 lg:py-3",
                  ]
                : [
                    "relative -mb-px h-auto shrink-0 rounded-none border-0 border-b-2 border-transparent bg-transparent px-3 py-4 text-[0.95rem] font-normal",
                    "whitespace-nowrap text-surface-700 transition-colors hover:border-surface-400 hover:bg-transparent hover:text-ink",
                    "focus-visible:-outline-offset-2 data-[selected]:border-accent data-[selected]:border-b-4 data-[selected]:font-semibold data-[selected]:text-ink sm:px-4",
                  ]
              ).join(" ")}
            >
              {tab.label}
            </Tabs.Trigger>
          </Fragment>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Fragment key={tab.id}>
          <Tabs.Content value={tab.id} className={rail ? "min-w-0 flex-1 p-5 sm:p-8" : "p-5 sm:p-7"}>
            {tab.content}
          </Tabs.Content>
        </Fragment>
      ))}
    </Tabs>
  );
}
