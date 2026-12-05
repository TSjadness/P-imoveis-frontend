import { ViewTransition, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Envolve o conteúdo de uma página: ao navegar com <Link>/router, a página antiga some e a nova sobe suave
 * (regras .page-out/.page-in em globals.css). Vai em CADA page.tsx, não no layout: layouts persistem entre
 * navegações, então o enter/exit nunca dispara neles. O <div> existe porque o ViewTransition precisa de um
 * elemento real para nomear.
 */
export function PageTransition({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div className={cn(className)}>{children}</div>
    </ViewTransition>
  );
}
