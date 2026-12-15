import type { Metadata } from "next";
import { CatalogView } from "@/components/shop/catalog-view";
import { parseCatalogFilters } from "@/modules/catalog/filters";
import { getCatalogFacets, getCatalogProducts } from "@/modules/catalog/server/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Alimentos para gatos",
  description:
    "Alimentos para gatos en versiones económica, media y premium. Consultá disponibilidad y coordiná la entrega por WhatsApp en CABA, Vicente López y Olivos.",
  alternates: { canonical: "/gatos" },
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function GatosPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = parseCatalogFilters(sp, "cat");
  const [result, facets] = await Promise.all([
    getCatalogProducts(filters),
    getCatalogFacets(),
  ]);

  return (
    <CatalogView
      basePath="/gatos"
      lockedSpecies="cat"
      filters={filters}
      result={result}
      facets={facets}
      heading="Alimentos para gatos"
      subheading="Nutrición para gatos de todas las edades. Coordinamos disponibilidad, precio y entrega por WhatsApp."
    />
  );
}
