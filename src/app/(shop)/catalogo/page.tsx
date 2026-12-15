import type { Metadata } from "next";
import { CatalogView } from "@/components/shop/catalog-view";
import { parseCatalogFilters } from "@/modules/catalog/filters";
import { getCatalogFacets, getCatalogProducts } from "@/modules/catalog/server/queries";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function titleFor(species?: string) {
  if (species === "dog") return "Alimentos para perros";
  if (species === "cat") return "Alimentos para gatos";
  return "Catálogo";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const species = typeof sp.species === "string" ? sp.species : undefined;
  return {
    title: titleFor(species),
    description:
      "Alimentos económicos, medios y premium para perros y gatos. Coordinamos disponibilidad, precio y entrega por WhatsApp.",
    alternates: {
      canonical: species === "dog" ? "/catalogo?species=dog" : species === "cat" ? "/catalogo?species=cat" : "/catalogo",
    },
  };
}

export default async function CatalogoPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const filters = parseCatalogFilters(sp);
  const [result, facets] = await Promise.all([
    getCatalogProducts(filters),
    getCatalogFacets(),
  ]);

  const heading =
    filters.species === "dog"
      ? "Alimentos para perros"
      : filters.species === "cat"
        ? "Alimentos para gatos"
        : "Catálogo";

  return (
    <CatalogView
      basePath="/catalogo"
      filters={filters}
      result={result}
      facets={facets}
      heading={heading}
      subheading="Elegí tu producto y coordinamos disponibilidad y precio por WhatsApp. Opciones económicas, medias y premium."
    />
  );
}
