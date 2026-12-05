import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EditorSkeleton } from "@/components/admin/properties/editor-skeleton";
import { PropertyEditor } from "@/components/admin/properties/property-editor";
import { propertyEditorSuggestions } from "@/lib/admin/property-editor-data";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import { toPropertyFormValues } from "@/lib/validation/property";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Editar imóvel" };

/**
 * Cache Components prerenderiza o shell da rota (menu do admin usa usePathname) e exige ao menos um parâmetro.
 * O conteúdo é sempre lido por requisição, dentro do Suspense e depois de conferir a sessão.
 */
export function generateStaticParams() {
  return [{ id: "shell" }];
}

export default function EditPropertyPage({ params }: PageProps<"/admin/imoveis/[id]">) {
  return (
    <PageTransition>
    <Suspense fallback={<EditorSkeleton />}>
      <EditPropertyEditor params={params} />
    </Suspense>
    </PageTransition>
  );
}

async function EditPropertyEditor({ params }: Pick<PageProps<"/admin/imoveis/[id]">, "params">) {
  await requireSession();
  const { id } = await params;
  const [property, suggestions] = await Promise.all([getData().properties.getById(id), propertyEditorSuggestions()]);
  if (!property) notFound();
  return (
    <PropertyEditor
      // Remonta o formulário quando outro imóvel é aberto (estado do RHF é por instância).
      key={property.id}
      id={property.id}
      initial={toPropertyFormValues(property)}
      savedSlug={property.slug}
      savedPublished={property.published}
      {...suggestions}
    />
  );
}
