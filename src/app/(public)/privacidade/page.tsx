import type { Metadata } from "next";

import { PageIntro } from "@/components/public/page-intro";
import { markdownHeadings, SimpleMarkdown } from "@/components/ui/simple-markdown";
import { getSiteSettings } from "@/lib/data/queries";
import { formatDate } from "@/lib/utils";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como os dados pessoais enviados pelo site são coletados, usados, armazenados e protegidos, conforme a LGPD.",
  alternates: { canonical: "/privacidade" },
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();
  const { content, updatedAt } = settings.privacyPolicy;
  const headings = markdownHeadings(content);

  return (
    <PageTransition className="pb-24">
      <PageIntro eyebrow="LGPD" title="Política de privacidade">
        <p className="mt-6 font-mono text-xs uppercase tracking-[0.06em] text-paper/70">
          Última atualização: <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
        </p>
      </PageIntro>

      <div className="container-editorial mt-14 grid gap-12 border-t hairline pt-12 lg:grid-cols-12">
        {headings.length > 2 && (
          <nav aria-label="Nesta página" className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-color">Nesta página</p>
              <ol className="mt-4 space-y-2 text-[0.95rem]">
                {headings.map((h, i) => (
                  <li key={h.id} className="flex gap-3">
                    <span aria-hidden className="w-5 shrink-0 tabular-nums text-surface-600">
                      {i + 1}
                    </span>
                    <a href={`#${h.id}`} className="hover:text-accent-strong">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
        )}
        <SimpleMarkdown source={content} className="max-w-2xl text-lg leading-relaxed text-surface-800 lg:col-span-8 lg:col-start-5" />
      </div>
    </PageTransition>
  );
}
