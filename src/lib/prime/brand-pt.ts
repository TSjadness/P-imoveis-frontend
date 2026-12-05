import type { PrimeReactPTOptions } from "primereact/api";
import type { DropdownPassThroughMethodOptions } from "primereact/dropdown";
import type { InputTextPassThroughMethodOptions } from "primereact/inputtext";
// usePassThrough é uma função pura (só mescla objetos), não um hook do React: o alias evita o falso positivo do lint.
import { usePassThrough as mergePassThrough } from "primereact/passthrough";
import Tailwind from "primereact/passthrough/tailwind";
import type { SkeletonPassThroughMethodOptions } from "primereact/skeleton";
import type { SliderPassThroughMethodOptions } from "primereact/slider";
import { classNames } from "primereact/utils";

/*
 * Tema da PrimeReact 10 = preset oficial Tailwind (primereact/passthrough/tailwind) + ajustes de marca.
 * As cores do preset (blue/gray) já foram remapeadas para a nossa paleta em src/styles/theme.css;
 * aqui entram só as mudanças de forma: raios pequenos, foco acessível, tipografia e densidade.
 *
 * mergeSections: true  → seções que não sobrescrevemos continuam vindo do preset.
 * mergeProps:   false → a seção que sobrescrevemos substitui a do preset (sem mistura de classes).
 */

/** Seção de pass-through só com classes. */
const cls = (...inputs: Parameters<typeof classNames>) => ({ className: classNames(...inputs) });

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong";
const navButton = classNames(
  "relative inline-flex h-10 min-w-10 items-center justify-center rounded-sm border border-transparent px-2 text-sm",
  "text-surface-700 transition-colors hover:border-surface-300 hover:text-ink",
  focusRing,
);
const carouselNav = cls(navButton, "size-11 shrink-0 self-center rounded-full border-surface-300 bg-paper disabled:opacity-40");

const brand: PrimeReactPTOptions = {
  dropdown: {
    root: ({ props, state }: DropdownPassThroughMethodOptions) =>
      cls(
        "relative inline-flex w-full cursor-pointer select-none rounded-sm border bg-paper transition-colors",
        state.focused || state.overlayVisible ? "border-brand" : "border-surface-300 hover:border-surface-500",
        state.focused && "outline-2 outline-offset-2 outline-accent-strong",
        props.disabled && "pointer-events-none cursor-default bg-surface-100 text-surface-600",
      ),
    input: ({ props }: DropdownPassThroughMethodOptions) =>
      cls(
        "block flex-auto cursor-pointer truncate bg-transparent px-3 py-2.5 text-left text-[0.95rem] outline-none",
        props.value === undefined || props.value === null || props.value === "" ? "text-surface-600" : "text-ink",
      ),
    trigger: cls("flex w-10 shrink-0 items-center justify-center text-surface-600"),
    // <select> espelho (sem foco, só para formulários nativos): fora da árvore de acessibilidade.
    select: { "aria-hidden": true },
    wrapper: cls("max-h-72 overflow-auto rounded-sm border border-surface-200 bg-paper text-ink shadow-[0_18px_40px_-24px_rgba(28,26,23,0.45)]"),
    list: cls("m-0 list-none py-1"),
    item: ({ context }: DropdownPassThroughMethodOptions) =>
      cls(
        "relative m-0 cursor-pointer px-3 py-2.5 text-[0.95rem] transition-colors",
        context.selected ? "bg-primary-50 font-semibold text-brand" : context.focused ? "bg-surface-100" : "hover:bg-surface-100",
        context.disabled && "pointer-events-none opacity-50",
      ),
  },

  slider: {
    root: ({ props }: SliderPassThroughMethodOptions) =>
      cls("relative h-1 w-full rounded-full bg-surface-300", props.disabled && "pointer-events-none opacity-50"),
    range: cls("absolute left-0 top-0 block h-full rounded-full bg-brand"),
    handle: cls(
      "absolute top-1/2 -ml-2.5 -mt-2.5 block size-5 cursor-grab touch-none rounded-full",
      "border-2 border-brand bg-paper shadow-[0_1px_3px_rgba(28,26,23,0.25)] transition-transform",
      "hover:scale-110 active:cursor-grabbing",
      focusRing,
    ),
  },

  accordion: {
    root: cls(""),
    accordiontab: {
      root: cls("border-b border-surface-300"),
      header: cls(""),
      headerAction: cls(
        "flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left no-underline select-none",
        "font-display text-xl leading-snug text-ink transition-colors hover:text-accent-strong md:text-2xl",
        focusRing,
      ),
      headerIcon: cls("order-last size-4 shrink-0 text-surface-600"),
      headerTitle: cls(""),
      content: cls("max-w-2xl pb-6 text-lg leading-relaxed text-surface-700"),
    },
  },

  sidebar: {
    mask: cls("flex bg-ink/50 transition-colors"),
  },

  carousel: {
    previousButton: carouselNav,
    nextButton: carouselNav,
    indicators: cls("mt-6 flex flex-wrap justify-center gap-2"),
    indicator: cls(""),
  },



  inputtext: {
    root: ({ props }: InputTextPassThroughMethodOptions) =>
      cls(
        "m-0 block w-full appearance-none rounded-sm border bg-paper px-3.5 py-3 text-[0.95rem] text-ink transition-colors",
        "placeholder:text-surface-500 focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-accent-strong",
        props.invalid ? "border-accent-strong" : "border-surface-300 hover:border-surface-500",
        props.disabled && "pointer-events-none bg-surface-100 text-surface-600",
      ),
  },

  password: {
    // O toggleMask envolve o input num IconField (sem seção global na v10): ele também precisa da largura toda.
    root: cls("relative flex w-full [&_[data-pc-name=iconfield]]:w-full"),
    showIcon: cls("absolute right-3.5 top-1/2 size-4 -translate-y-1/2 cursor-pointer text-surface-600 hover:text-ink"),
    hideIcon: cls("absolute right-3.5 top-1/2 size-4 -translate-y-1/2 cursor-pointer text-surface-600 hover:text-ink"),
  },



  chips: {
    container: cls(
      "m-0 flex w-full cursor-text list-none flex-wrap items-center gap-1.5 rounded-sm border border-surface-300 bg-paper px-2.5 py-2 transition-colors hover:border-surface-500",
      "focus-within:border-brand focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent-strong",
    ),
    token: cls("inline-flex items-center gap-1.5 rounded-sm bg-primary-50 px-2 py-1 text-sm text-brand"),
    removeTokenIcon: cls("size-3.5 cursor-pointer text-brand/70 hover:text-accent-strong"),
    inputToken: cls("inline-flex flex-1 py-1"),
    input: cls("w-full min-w-40 border-0 bg-transparent p-0 text-[0.95rem] outline-none placeholder:text-surface-500"),
  },

  skeleton: {
    root: ({ props }: SkeletonPassThroughMethodOptions) =>
      cls("relative overflow-hidden bg-surface-200 animate-pulse", props.shape === "circle" ? "rounded-full" : "rounded-sm"),
  },
};

/** Preset Tailwind oficial + identidade da marca. */
export const brandPassThrough = mergePassThrough(Tailwind, brand, {
  mergeSections: true,
  mergeProps: false,
}) as PrimeReactPTOptions;
