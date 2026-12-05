import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";

import type { PublicProperty } from "@/lib/data/types";
import { catalogHref } from "@/lib/search-params";
import { cn } from "@/lib/utils";

/** CTA para imóveis vendidos/alugados: leva ao catálogo com mesmo tipo, finalidade e cidade. */
export function SimilarLink({ property, className }: { property: PublicProperty; className?: string }) {
  return (
    <Link
      href={catalogHref({ type: property.type, purpose: property.purpose, city: property.city })}
      className={cn(
        "relative z-10 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-strong underline-offset-4 hover:underline",
        className,
      )}
    >
      Quero opções semelhantes
      <ArrowRight size={16} aria-hidden />
    </Link>
  );
}
