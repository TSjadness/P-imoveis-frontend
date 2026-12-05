"use client";

import { Heart } from "@phosphor-icons/react";

import { toast } from "@/components/ui/toast";
import { useFavorites } from "@/lib/favorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  propertyId: string;
  title: string;
  /** "icon" = só o coração (cards); "label" = coração + texto (detalhe). */
  variant?: "icon" | "label";
  className?: string;
}

/** Coração de favorito. Funciona dentro de cards com link: o clique não navega. */
export function FavoriteButton({ propertyId, title, variant = "icon", className }: FavoriteButtonProps) {
  const { has, toggle } = useFavorites();
  const active = has(propertyId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Remover ${title} dos favoritos` : `Salvar ${title} nos favoritos`}
      data-active={active ? "" : undefined}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (toggle(propertyId)) toast.success({ title: "Salvo nos favoritos", description: "Veja todos no coração do topo da página." });
      }}
      className={cn(
        "group/fav inline-flex items-center justify-center gap-2 text-ink transition-colors",
        variant === "icon"
          ? "size-10 bg-paper hover:bg-accent hover:text-ink"
          : "rounded-sm border border-surface-300 bg-paper px-3 py-3 text-sm font-semibold hover:border-ink",
        "data-[active]:text-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-strong",
        className,
      )}
    >
      <Heart size={variant === "icon" ? 20 : 18} weight={active ? "fill" : "regular"} aria-hidden className="group-data-[active]/fav:animate-heart-pop" />
      {variant === "label" && <span>{active ? "Salvo" : "Salvar"}</span>}
    </button>
  );
}
