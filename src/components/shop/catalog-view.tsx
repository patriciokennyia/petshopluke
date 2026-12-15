import Link from "next/link";
import { PackageOpen, Search, SlidersHorizontal } from "lucide-react";
import { ProductCard } from "@/components/shop/product-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import {
  SORT_OPTIONS,
  catalogHref,
  type CatalogFilters,
} from "@/modules/catalog/filters";
import type { CatalogFacets, CatalogResult } from "@/modules/catalog/server/queries";
import { TIER_OPTIONS, type Species } from "@/modules/catalog/constants";

const selectClass =
  "flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

const SPECIES_TABS: { label: string; value?: Species }[] = [
  { label: "Todos", value: undefined },
  { label: "Perros", value: "dog" },
  { label: "Gatos", value: "cat" },
];

export function CatalogView({
  basePath,
  filters,
  result,
  facets,
  heading,
  subheading,
  lockedSpecies,
}: {
  basePath: string;
  filters: CatalogFilters;
  result: CatalogResult;
  facets: CatalogFacets;
  heading: string;
  subheading?: string;
  lockedSpecies?: Species;
}) {
  const omitSpecies = Boolean(lockedSpecies);
  const resetFilters: CatalogFilters = {
    species: filters.species,
    sort: "featured",
    page: 1,
  };
  const hasFilters = Boolean(
    filters.category || filters.brand || filters.tier || filters.q,
  );

  return (
    <Container className="py-12">
      <div className="mb-8 space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl">{heading}</h1>
          {subheading ? (
            <p className="max-w-xl text-sm text-neutral-muted">{subheading}</p>
          ) : null}
        </div>

        {lockedSpecies ? null : (
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Especie">
            {SPECIES_TABS.map((tab) => {
              const active = filters.species === tab.value;
              return (
                <Link
                  key={tab.label}
                  role="tab"
                  aria-selected={active}
                  href={catalogHref(basePath, { ...filters, species: tab.value, page: 1 })}
                  className={cn(
                    "rounded-pill border px-4 py-2 text-sm font-medium transition-colors",
                    active
                      ? "border-green-forest bg-green-forest text-neutral-white"
                      : "border-neutral-line bg-neutral-white text-neutral-muted hover:border-brand-camel hover:text-brand-espresso",
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Card className="mb-8 p-4">
        <form action={basePath} method="get" className="space-y-3">
          {omitSpecies && filters.species ? (
            <input type="hidden" name="species" value={filters.species} />
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
                Buscar
              </label>
              <Input
                id="q"
                name="q"
                defaultValue={filters.q ?? ""}
                placeholder="Nombre del producto"
              />
            </div>

            <div>
              <label
                htmlFor="category"
                className="mb-1.5 block text-xs font-medium text-brand-espresso"
              >
                Categoría
              </label>
              <select
                id="category"
                name="category"
                defaultValue={filters.category ?? ""}
                className={selectClass}
              >
                <option value="">Todas</option>
                {facets.categories.map((category) => (
                  <option key={category.id} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="brand" className="mb-1.5 block text-xs font-medium text-brand-espresso">
                Marca
              </label>
              <select
                id="brand"
                name="brand"
                defaultValue={filters.brand ?? ""}
                className={selectClass}
              >
                <option value="">Todas</option>
                {facets.brands.map((brand) => (
                  <option key={brand.id} value={brand.slug}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tier" className="mb-1.5 block text-xs font-medium text-brand-espresso">
                Línea
              </label>
              <select
                id="tier"
                name="tier"
                defaultValue={filters.tier ?? ""}
                className={selectClass}
              >
                <option value="">Todas</option>
                {TIER_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full sm:w-56">
              <label htmlFor="sort" className="mb-1.5 block text-xs font-medium text-brand-espresso">
                Ordenar por
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={filters.sort}
                className={selectClass}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              {hasFilters || filters.q ? (
                <Link
                  href={catalogHref(basePath, resetFilters, { omitSpecies })}
                  className={buttonVariants({ variant: "ghost" })}
                >
                  Limpiar
                </Link>
              ) : null}
              <Button type="submit" variant="primary">
                <SlidersHorizontal className="h-4 w-4" aria-hidden />
                Filtrar
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {result.total > 0 ? (
        <p className="mb-4 text-sm text-neutral-muted" aria-live="polite">
          Mostrando {result.rangeStart}–{result.rangeEnd} de {result.total}{" "}
          {result.total === 1 ? "producto" : "productos"}.
        </p>
      ) : null}

      {result.products.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <PackageOpen className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">
            No encontramos productos
          </p>
          <p className="max-w-md text-sm text-neutral-muted">
            Probá con otra búsqueda o quitá los filtros. Si necesitás algo en particular,
            escribinos por WhatsApp y lo buscamos por vos.
          </p>
          {hasFilters || filters.q || filters.species ? (
            <Link
              href={catalogHref(basePath, resetFilters, { omitSpecies })}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <Search className="h-4 w-4" aria-hidden />
              Limpiar filtros
            </Link>
          ) : null}
        </Card>
      )}

      {result.totalPages > 1 ? (
        <nav
          className="flex items-center justify-between gap-3 pt-8"
          aria-label="Paginación"
        >
          {filters.page > 1 ? (
            <Link
              href={catalogHref(basePath, { ...filters, page: filters.page - 1 }, { omitSpecies })}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Anterior
            </Link>
          ) : (
            <span
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "pointer-events-none opacity-50",
              )}
              aria-disabled="true"
            >
              Anterior
            </span>
          )}

          <span className="text-sm text-neutral-muted">
            Página {Math.min(filters.page, result.totalPages)} de {result.totalPages}
          </span>

          {filters.page < result.totalPages ? (
            <Link
              href={catalogHref(basePath, { ...filters, page: filters.page + 1 }, { omitSpecies })}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Siguiente
            </Link>
          ) : (
            <span
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "pointer-events-none opacity-50",
              )}
              aria-disabled="true"
            >
              Siguiente
            </span>
          )}
        </nav>
      ) : null}
    </Container>
  );
}
