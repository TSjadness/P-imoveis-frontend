import { ArrowRight, Quotes, SealCheck } from "@phosphor-icons/react/ssr";
import Image from "next/image";
import Link from "next/link";

import { InView } from "@/components/fx/in-view";
import { NumberTicker } from "@/components/fx/number-ticker";
import type { BrokerProfile, HomeSection } from "@/lib/data/types";

import type { BrokerStats } from "../broker-stats";

import { SectionHeading } from "./section-heading";

/** Corretor: retrato grande com moldura Sol deslocada, bio, frase-assinatura, CRECI e números gigantes em mono. */
export function BrokerSection({
  section,
  index,
  total,
  broker,
  stats,
}: {
  section: HomeSection;
  index: number;
  total: number;
  broker: BrokerProfile;
  stats: BrokerStats;
}) {
  const numbers = [
    { value: stats.yearsOfExperience, label: "anos de experiência", show: stats.yearsOfExperience > 0 },
    { value: stats.propertiesAnnounced, label: "imóveis anunciados", show: stats.propertiesAnnounced > 0 },
    { value: stats.neighborhoodsServed, label: "bairros atendidos", show: stats.neighborhoodsServed > 0 },
  ].filter((n) => n.show);

  return (
    <section aria-labelledby="broker-title" className="overflow-hidden py-20 md:py-28">
      <div className="container-editorial">
        <SectionHeading id="broker-title" index={index} total={total} eyebrow={section.eyebrow} title={section.title} />

        <div className="mt-14 grid items-start gap-14 lg:grid-cols-12">
          <InView className="relative mx-auto w-full max-w-md lg:col-span-5">
            <div aria-hidden className="absolute -bottom-3 -right-3 h-full w-full rounded-xl bg-accent" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-200">
              {broker.photo && (
                <Image
                  src={broker.photo.url}
                  alt={broker.photo.alt || "Foto de " + broker.name}
                  fill
                  sizes="(min-width: 1024px) 28rem, 90vw"
                  className="object-cover grayscale-[0.25]"
                />
              )}
              <p className="absolute left-0 top-0 flex items-center gap-2 bg-ipe px-3 py-2 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-ink">
                <SealCheck size={18} weight="fill" aria-hidden />
                {broker.creci}
              </p>
            </div>
          </InView>

          <div className="lg:col-span-7 lg:pl-6">
            <p className="font-display text-3xl font-extrabold leading-none tracking-[-0.03em]">{broker.name}</p>
            <div className="mt-5 max-w-2xl space-y-4 text-lg leading-relaxed text-surface-700">
              {broker.bio.split(/\n{2,}/).map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
            </div>

            {broker.quote && (
              <figure className="relative mt-10 border-l-4 border-accent pl-6">
                <Quotes size={36} weight="fill" aria-hidden className="mb-3 text-accent" />
                <blockquote className="text-[clamp(1.5rem,2.8vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">{broker.quote}</blockquote>
                <figcaption className="mt-3 font-mono text-xs uppercase tracking-[0.08em] text-surface-700">— {broker.name}</figcaption>
              </figure>
            )}

            {numbers.length > 0 && (
              <dl className="mt-12 grid grid-cols-3 border-y border-ink/25">
                {numbers.map((n) => (
                  <div
                    key={n.label}
                    className="flex flex-col-reverse border-r border-ink/25 py-6 pr-3 last:border-r-0 [&:not(:first-child)]:pl-3 md:[&:not(:first-child)]:pl-6"
                  >
                    <dt className="mt-3 font-mono text-[0.7rem] font-medium uppercase tracking-[0.06em] text-surface-700">{n.label}</dt>
                    <dd className="font-mono text-[clamp(2.5rem,6vw,5.5rem)] font-semibold leading-none tracking-[-0.05em]">
                      <NumberTicker value={n.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <Link
              href="/sobre"
              className="group mt-10 inline-flex items-center gap-2 border-b-2 border-ink/25 pb-1 font-mono text-xs font-semibold uppercase tracking-[0.08em] transition-colors hover:border-accent hover:text-accent-strong"
            >
              Conheça meu trabalho
              <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
