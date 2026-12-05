import type { Metadata } from "next";
import { Suspense } from "react";

import { EditorSkeleton } from "@/components/admin/properties/editor-skeleton";
import { PropertyEditor } from "@/components/admin/properties/property-editor";
import { propertyEditorSuggestions } from "@/lib/admin/property-editor-data";
import { requireSession } from "@/lib/auth/session";
import { getData } from "@/lib/data";
import type { PropertyFormValues } from "@/lib/validation/property";
import { PageTransition } from "@/components/ui/page-transition";

export const metadata: Metadata = { title: "Novo imóvel" };

export default function NewPropertyPage() {
  return (
    <PageTransition>
    <Suspense fallback={<EditorSkeleton />}>
      <NewPropertyEditor />
    </Suspense>
    </PageTransition>
  );
}

async function NewPropertyEditor() {
  await requireSession();
  const [code, suggestions] = await Promise.all([getData().properties.nextCode(), propertyEditorSuggestions()]);
  const initial: PropertyFormValues = {
    title: "",
    slug: "",
    code,
    description: "",
    purpose: "venda",
    type: "casa",
    status: "disponivel",
    featured: false,
    published: false,
    price: 0,
    previousPrice: null,
    condoFee: null,
    iptu: null,
    city: suggestions.cities[0] ?? "",
    neighborhood: "",
    addressPrivate: "",
    bedrooms: 0,
    suites: 0,
    bathrooms: 0,
    parking: 0,
    areaBuilt: 0,
    areaLand: 0,
    amenities: [],
    media: [],
    seoTitle: "",
    seoDescription: "",
  };
  return <PropertyEditor id={null} initial={initial} {...suggestions} />;
}
