"use client";

/*
 * Origem: React Bits — Blur Text (https://reactbits.dev/text-animations/blur-text)
 * Licença: MIT + Commons Clause (c) David Haz. Adaptado e reduzido: só o efeito "blur" por palavra,
 * disparo no carregamento, elemento configurável (h1/h2/p), texto completo para leitores de tela
 * e nenhuma animação com prefers-reduced-motion.
 */
import { m, useReducedMotion } from "motion/react";
import type { ElementType } from "react";

import { cn } from "@/lib/utils";

interface BlurTextProps {
  text: string;
  id?: string;
  as?: ElementType;
  className?: string;
  /** Intervalo entre palavras, em segundos. */
  stagger?: number;
  /** Atraso inicial, em segundos. */
  delay?: number;
  /** Índices das palavras que recebem destaque. */
  emphasize?: number[];
  /** Classe aplicada às palavras em destaque (padrão: Sol forte, que passa AA sobre fundo claro). */
  emphasisClassName?: string;
}

export function BlurText({
  text,
  id,
  as: Tag = "p",
  className,
  stagger = 0.08,
  delay = 0.1,
  emphasize = [],
  emphasisClassName = "text-accent-strong",
}: BlurTextProps) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");

  return (
    <Tag id={id} className={cn("flex flex-wrap", className)}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <m.span
          key={`${word}-${i}`}
          aria-hidden="true"
          className={cn("inline-block will-change-[transform,filter,opacity]", emphasize.includes(i) && emphasisClassName)}
          initial={reduceMotion ? false : { filter: "blur(10px)", opacity: 0, y: -24 }}
          animate={{ filter: "blur(0px)", opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: delay + i * stagger }}
        >
          {word}
          {i < words.length - 1 ? " " : ""}
        </m.span>
      ))}
    </Tag>
  );
}
