"use client";

import { m } from "motion/react";
import Link from "next/link";
import { useMemo } from "react";

import type { NeighborhoodEntry } from "./neighborhoods-list";

const SIZE = 340;
const CENTER = SIZE / 2;
const GOLDEN_ANGLE = 2.399963229728653;

interface Node {
  x: number;
  y: number;
  r: number;
}

/** Hash determinístico do nome (0..1): a mesma posição no servidor e no navegador, sem Math.random. */
function unit(text: string, salt: number): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

/**
 * Espalha os bairros em espiral áurea (phyllotaxis) com um desvio por nome, e liga cada um ao vizinho mais
 * próximo já posicionado (uma árvore de linhas finas). O tamanho do ponto cresce com a raiz do nº de imóveis.
 */
function layout(entries: NeighborhoodEntry[]): { nodes: Node[]; edges: [number, number][] } {
  const total = entries.length;
  const maxRadius = CENTER - 34;
  const nodes = entries.map((entry, i) => {
    const angle = i * GOLDEN_ANGLE + unit(entry.name, 1) * 0.6;
    const distance = Math.sqrt((i + 0.6) / (total + 0.2)) * maxRadius * (0.88 + unit(entry.name, 2) * 0.2);
    return {
      x: CENTER + Math.cos(angle) * distance,
      y: CENTER + Math.sin(angle) * distance,
      r: 5 + Math.sqrt(entry.count) * 3.2,
    };
  });
  const edges: [number, number][] = [];
  for (let i = 1; i < nodes.length; i++) {
    let best = 0;
    let bestDistance = Infinity;
    for (let j = 0; j < i; j++) {
      const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
      if (d < bestDistance) {
        bestDistance = d;
        best = j;
      }
    }
    edges.push([best, i]);
  }
  return { nodes, edges };
}

interface NeighborhoodMapProps {
  entries: NeighborhoodEntry[];
  active: number | null;
  onActiveChange: (index: number | null) => void;
}

/**
 * Esquema ilustrativo dos bairros atendidos (uma "constelação"): NÃO é um mapa em escala, e as posições são só
 * estéticas. Decorativo para leitores de tela (a lista ao lado traz os mesmos links); com o mouse, passar sobre
 * um ponto destaca o bairro na lista e vice-versa.
 */
export function NeighborhoodMap({ entries, active, onActiveChange }: NeighborhoodMapProps) {
  const { nodes, edges } = useMemo(() => layout(entries), [entries]);
  const cities = useMemo(() => [...new Set(entries.map((e) => e.city))], [entries]);
  const current = active === null ? null : entries[active];

  return (
    <figure aria-hidden className="relative w-full max-w-[21rem] select-none">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="h-auto w-full overflow-visible" role="presentation">
        {/* Anéis de referência (decoração) */}
        {[0.34, 0.66, 1].map((scale) => (
          <circle
            key={scale}
            cx={CENTER}
            cy={CENTER}
            r={(CENTER - 18) * scale}
            fill="none"
            className="stroke-surface-300"
            strokeWidth={1}
            strokeDasharray={scale === 1 ? undefined : "2 6"}
          />
        ))}

        {edges.map(([from, to]) => (
          <line
            key={`${from}-${to}`}
            x1={nodes[from].x}
            y1={nodes[from].y}
            x2={nodes[to].x}
            y2={nodes[to].y}
            className={active === from || active === to ? "stroke-accent-strong" : "stroke-surface-400"}
            strokeWidth={1}
            style={{ transition: "stroke 300ms" }}
          />
        ))}

        {entries.map((entry, i) => {
          const node = nodes[i];
          const isActive = active === i;
          const tone = cities.indexOf(entry.city) === 0 ? "brand" : "accent";
          return (
            <m.g
              key={`${entry.city}-${entry.name}`}
              initial={{ opacity: 0, scale: 0.4 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-10% 0px" }}
              transition={{ duration: 0.6, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: `${node.x}px ${node.y}px`, transformBox: "view-box" }}
            >
              {isActive && (
                <circle cx={node.x} cy={node.y} r={node.r + 8} className="origin-center animate-ping fill-accent/25" style={{ transformBox: "fill-box" }} />
              )}
              <Link
                href={entry.href}
                tabIndex={-1}
                onPointerEnter={() => onActiveChange(i)}
                onPointerLeave={() => onActiveChange(null)}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.r}
                  strokeWidth={1.5}
                  className={
                    isActive
                      ? "cursor-pointer fill-accent-strong stroke-accent-strong"
                      : tone === "brand"
                        ? "cursor-pointer fill-paper stroke-brand"
                        : "cursor-pointer fill-paper stroke-accent-strong"
                  }
                  style={{ transition: "fill 250ms, stroke 250ms" }}
                />
                {/* Alvo de toque maior que o ponto visível. */}
                <circle cx={node.x} cy={node.y} r={Math.max(node.r + 8, 16)} fill="transparent" />
              </Link>
            </m.g>
          );
        })}
      </svg>

      {/* Leitura no centro: o bairro em foco, ou o resumo. */}
      <figcaption className="mt-4 min-h-[3.25rem] text-center">
        <span className="block font-display text-2xl leading-tight">{current ? current.name : `${entries.length} bairros`}</span>
        <span className="block text-xs uppercase tracking-[0.18em] text-surface-700">
          {current
            ? `${current.city} · ${current.count} ${current.count === 1 ? "imóvel" : "imóveis"}`
            : "Esquema ilustrativo · fora de escala"}
        </span>
      </figcaption>
    </figure>
  );
}
