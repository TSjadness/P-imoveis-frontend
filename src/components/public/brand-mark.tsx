import Image from "next/image";
import Link from "next/link";

import type { MediaItem } from "@/lib/data/types";
import { cn } from "@/lib/utils";

/**
 * Logo enviado no admin ou, na falta dele, a marca tipográfica: o nome do site em Bricolage 800, última palavra em Sol.
 * `tone="paper"` = sobre fundo escuro (o header agora é Tinta); `tone="ink"` = sobre fundo claro.
 */
export function BrandMark({
  siteName,
  logo,
  className,
  tone = "ink",
}: {
  siteName: string;
  logo?: MediaItem;
  className?: string;
  tone?: "ink" | "paper";
}) {
  const words = siteName.split(" ");
  const last = words.length > 1 ? words.pop() : undefined;
  const first = words.join(" ");
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2", className)} aria-label={`${siteName}: página inicial`}>
      {logo ? (
        <Image src={logo.url} alt="" width={160} height={48} className="h-10 w-auto object-contain" />
      ) : (
        <span className={cn("font-display text-[1.4rem] font-extrabold leading-none tracking-[-0.04em]", tone === "paper" ? "text-paper" : "text-ink")}>
          {first}
          {last && <span className={tone === "paper" ? "text-accent-light" : "text-accent-strong"}> {last}</span>}
        </span>
      )}
    </Link>
  );
}
