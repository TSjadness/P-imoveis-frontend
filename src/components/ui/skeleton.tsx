import { Skeleton as PrimeSkeleton } from "primereact/skeleton";

import { cn } from "@/lib/utils";

/**
 * Skeleton da PrimeReact 10. Ela define largura/altura por estilo inline, então o tamanho fica
 * no contêiner (classes Tailwind) e o Skeleton ocupa 100% dele.
 */
export function Skeleton({ className, shape }: { className?: string; shape?: "rectangle" | "circle" }) {
  return (
    <div className={cn("block", className)} aria-hidden>
      <PrimeSkeleton width="100%" height="100%" shape={shape} />
    </div>
  );
}
