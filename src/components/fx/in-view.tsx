"use client";

/*
 * Origem: Motion Primitives — In View (https://motion-primitives.com/docs/in-view)
 * Licença: MIT (c) Ibelick. Adaptado: usa `m` (LazyMotion), variantes padrão de "subir e aparecer",
 * dispara uma vez por padrão e aceita delay.
 */
import { m, useInView, type Transition, type UseInViewOptions, type Variant } from "motion/react";
import { useRef, type ReactNode } from "react";

export interface InViewProps {
  children: ReactNode;
  className?: string;
  variants?: { hidden: Variant; visible: Variant };
  transition?: Transition;
  viewOptions?: UseInViewOptions;
  delay?: number;
}

const defaultVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export function InView({ children, className, variants = defaultVariants, transition, viewOptions, delay = 0 }: InViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "0px 0px -12% 0px", ...viewOptions });

  return (
    <m.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      transition={transition ?? { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay }}
    >
      {children}
    </m.div>
  );
}
