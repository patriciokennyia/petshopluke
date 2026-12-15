import type { Metadata } from "next";
import { CatalogView } from "@/components/shop/catalog-view";
import { parseCatalogFilters } from "@/modules/catalog/filters";
import { getCatalogFacets, getCatalogProducts } from "@/modules/catalog/server/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Alimentos para perros",
  description:
    "Alimentos para perros en versiones económica, media y premium. Consultá disponibilidad y coordiná la entrega por WhatsApp en CABA, Vicente López y Olivos.",
  alternates: { canonical: "/perros" },
};

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function PerrosPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = parseCatalogFilters(sp, "dog");
  const [result, facets] = await Promise.all([
    getCatalogProducts(filters),
    getCatalogFacets(),
  ]);

  return (
    <CatalogView
      basePath="/perros"
      lockedSpecies="dog"
      filters={filters}
      result={result}
      facets={facets}
      heading="Alimentos para perros"
      subheading="Opciones para cada etapa y presupuesto. Te asesoramos por WhatsApp para elegir la mejor para tu perro."
    />
  );
}
