import { Clock, Phone, WhatsappLogo } from "@phosphor-icons/react/ssr";
import Image from "next/image";

import { InView } from "@/components/fx/in-view";
import type { HomeSection, MediaItem } from "@/lib/data/types";

/** CTA final: foto full-bleed escurecida, título Display e botão Sol com texto Tinta. */
export function FinalCta({
  section,
  whatsappHref,
  phone,
  phoneHref,
  serviceHours,
  image,
}: {
  section: HomeSection;
  whatsappHref: string;
  phone: string;
  phoneHref: string;
  serviceHours: string;
  image?: MediaItem;
}) {
  return (
    <section aria-labelledby="final-cta-title" className="relative isolate overflow-hidden bg-ink py-28 text-paper md:py-44">
      {image && (
        <div aria-hidden className="absolute inset-0 -z-10">
          <Image src={image.url} alt="" fill sizes="100vw" quality={60} className="object-cover" />
          <div className="absolute inset-0 bg-ink/80" />
        </div>
      )}
      <div className="container-editorial">
        <InView>
          <h2 id="final-cta-title" className="max-w-6xl text-[clamp(3rem,9.5vw,9.5rem)] font-extrabold leading-[0.88] tracking-[-0.045em]">
            {section.title}
          </h2>
        </InView>
        {section.subtitle && <p className="mt-8 max-w-xl text-lg leading-relaxed text-paper/80">{section.subtitle}</p>}
        <div className="mt-14 flex flex-col gap-6 border-t border-paper/25 pt-8 md:flex-row md:items-center md:justify-between">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 bg-accent px-8 py-5 text-lg font-semibold text-ink transition-colors hover:bg-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
          >
            <WhatsappLogo size={26} weight="fill" aria-hidden />
            {section.ctaLabel ?? "Conversar no WhatsApp"}
          </a>
          <div className="flex flex-col gap-3 font-mono text-sm text-paper/80 sm:flex-row sm:gap-10">
            <a href={phoneHref} className="inline-flex items-center gap-2 transition-colors hover:text-accent-light">
              <Phone size={20} aria-hidden />
              {phone}
            </a>
            <p className="inline-flex items-center gap-2">
              <Clock size={20} aria-hidden />
              {serviceHours}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
