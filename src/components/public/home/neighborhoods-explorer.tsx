"use client";

import { useState } from "react";

import type { HomeSection } from "@/lib/data/types";

import { NeighborhoodMap } from "./neighborhood-map";
import { NeighborhoodsList, type NeighborhoodEntry } from "./neighborhoods-list";
import { SectionHeading } from "./section-heading";

/** Título + esquema de bairros + lista, com o destaque sincronizado entre o esquema e a lista. */
export function NeighborhoodsExplorer({
  section,
  index,
  total,
  entries,
}: {
  section: HomeSection;
  index: number;
  total: number;
  entries: NeighborhoodEntry[];
}) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <>
      <SectionHeading
        id="neighborhoods-title"
        index={index}
        total={total}
        eyebrow={section.eyebrow}
        title={section.title}
        subtitle={section.subtitle}
        action={
          <div className="hidden shrink-0 lg:block">
            <NeighborhoodMap entries={entries} active={active} onActiveChange={setActive} />
          </div>
        }
      />
      <NeighborhoodsList entries={entries} active={active} onActiveChange={setActive} />
    </>
  );
}
