"use client";

import { Heart } from "@phosphor-icons/react";
import Link from "next/link";

import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

/** Coração do cabeçalho com a contagem de favoritos. `onDark` = usado sobre o header Tinta. */
export function FavoritesLink({ onDark = false }: { onDark?: boolean }) {
  const { count } = useFavorites();
  return (
    <Link
      href="/favoritos"
      aria-label={count > 0 ? `Meus favoritos (${count})` : "Meus favoritos"}
      className={cn(
        "relative inline-flex size-11 items-center justify-center transition-colors",
        onDark ? "text-paper hover:bg-paper/10" : "text-ink hover:bg-surface-100",
      )}
    >
      <Heart size={24} weight={count > 0 ? "fill" : "regular"} aria-hidden className={count > 0 ? (onDark ? "text-accent" : "text-accent-strong") : undefined} />
      {count > 0 && (
        <span
          aria-hidden
          className={cn(
            "absolute right-1 top-1 grid min-w-4 place-items-center px-1 font-mono text-[0.65rem] font-bold leading-4 tabular-nums",
            onDark ? "bg-accent text-ink" : "bg-ink text-paper",
          )}
        >
          {count}
        </span>
      )}
    </Link>
  );
}
