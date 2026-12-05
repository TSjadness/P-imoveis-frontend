import { ArrowUpRight, Check } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";

import type { HomeSection, MediaItem } from "@/lib/data/types";

import { SectionHeading } from "./section-heading";

/** Captação: bloco de cor cheia (Sol) com texto Tinta, benefícios em linhas e CTA Tinta; metade com foto recortada. */
export function CaptureSection({
  section,
  index,
  total,
  benefits,
  image,
}: {
  section: HomeSection;
  index: number;
  total: number;
  benefits: string[];
  image?: MediaItem;
}) {
  return (
    <section aria-labelledby="capture-title" className="grid bg-accent text-ink lg:grid-cols-2">
      <div className="px-5 py-20 sm:px-10 md:py-28 lg:pl-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] lg:pr-16">
        <SectionHeading
          id="capture-title"
          index={index}
          total={total}
          eyebrow={section.eyebrow}
          title={section.title}
          subtitle={section.subtitle}
          tone="accent"
        />
        <ul className="mt-12">
          {benefits.map((benefit) => (
            <li key={benefit} className="flex gap-4 border-t border-ink/40 py-4 text-lg font-medium last:border-b">
              <Check size={22} weight="bold" aria-hidden className="mt-1 shrink-0" />
              {benefit}
            </li>
          ))}
        </ul>
        <Link
          href="/anuncie"
          className="group mt-12 inline-flex items-center gap-3 bg-ink px-7 py-4 font-semibold text-paper transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {section.ctaLabel ?? "Anunciar meu imóvel"}
          <ArrowUpRight size={20} weight="bold" aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </Link>
      </div>
      <div className="relative min-h-[22rem] lg:min-h-full">
        {image && (
          <Image
            src={image.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover grayscale-[0.15] lg:[clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]"
          />
        )}
      </div>
    </section>
  );
}
