import { HouseLine } from "@phosphor-icons/react/ssr";
import Image from "next/image";

import type { MediaItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";

interface PropertyImageProps {
  media?: MediaItem;
  sizes: string;
  className?: string;
  priority?: boolean;
  quality?: 60 | 75 | 85;
}

/** Imagem com `fill` (o pai define o tamanho). Sem foto, mostra um placeholder discreto. */
export function PropertyImage({ media, sizes, className, priority, quality = 75 }: PropertyImageProps) {
  if (!media) {
    return (
      <div className={cn("absolute inset-0 grid place-items-center bg-surface-200 text-surface-500", className)}>
        <HouseLine size={40} weight="thin" aria-hidden />
        <span className="sr-only">Imóvel sem foto</span>
      </div>
    );
  }
  return (
    <Image
      src={media.url}
      alt={media.alt}
      fill
      sizes={sizes}
      quality={quality}
      loading={priority ? "eager" : undefined}
      fetchPriority={priority ? "high" : undefined}
      className={cn("object-cover", className)}
    />
  );
}
