import type { HomeSection } from "@/lib/data/types";

import { NeighborhoodsExplorer } from "./neighborhoods-explorer";
import type { NeighborhoodEntry } from "./neighborhoods-list";

export function NeighborhoodsSection({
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
  if (entries.length === 0) return null;
  return (
    <section aria-labelledby="neighborhoods-title" className="container-editorial py-20 md:py-28">
      <NeighborhoodsExplorer section={section} index={index} total={total} entries={entries} />
    </section>
  );
}
