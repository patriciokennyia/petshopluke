import type { ProductTier, Species } from "@/modules/catalog/constants";

export type CatalogSort = "featured" | "price_asc" | "price_desc" | "name_asc";

export type CatalogFilters = {
  species?: Species;
  category?: string;
  brand?: string;
  tier?: ProductTier;
  q?: string;
  sort: CatalogSort;
  page: number;
};

export const CATALOG_PAGE_SIZE = 9;

export const SORT_OPTIONS: { value: CatalogSort; label: string }[] = [
  { value: "featured", label: "Destacados" },
  { value: "price_asc", label: "Menor precio" },
  { value: "price_desc", label: "Mayor precio" },
  { value: "name_asc", label: "Nombre (A-Z)" },
];

const SPECIES_VALUES: Species[] = ["dog", "cat", "general"];
const TIER_VALUES: ProductTier[] = ["economy", "mid", "premium"];
const SORT_VALUES: CatalogSort[] = ["featured", "price_asc", "price_desc", "name_asc"];

type RawSearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function safeSlug(value?: string): string | undefined {
  if (!value) return undefined;
  const slug = value.trim().slice(0, 80);
  return /^[a-z0-9-]+$/.test(slug) ? slug : undefined;
}

export function parseCatalogFilters(
  searchParams: RawSearchParams,
  fixedSpecies?: Species,
): CatalogFilters {
  const speciesRaw = fixedSpecies ?? first(searchParams.species);
  const species = SPECIES_VALUES.includes(speciesRaw as Species)
    ? (speciesRaw as Species)
    : undefined;

  const tierRaw = first(searchParams.tier);
  const tier = TIER_VALUES.includes(tierRaw as ProductTier) ? (tierRaw as ProductTier) : undefined;

  const sortRaw = first(searchParams.sort) as CatalogSort | undefined;
  const sort = sortRaw && SORT_VALUES.includes(sortRaw) ? sortRaw : "featured";

  const pageRaw = Number.parseInt(first(searchParams.page) ?? "1", 10);
  const page = Number.isFinite(pageRaw) && pageRaw > 0 ? Math.min(pageRaw, 999) : 1;

  const q = (first(searchParams.q) ?? "").trim().slice(0, 80);

  return {
    species,
    category: safeSlug(first(searchParams.category)),
    brand: safeSlug(first(searchParams.brand)),
    tier,
    q: q || undefined,
    sort,
    page,
  };
}

export function catalogQueryString(
  filters: CatalogFilters,
  options?: { omitSpecies?: boolean },
): string {
  const params = new URLSearchParams();
  if (!options?.omitSpecies && filters.species) params.set("species", filters.species);
  if (filters.category) params.set("category", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.tier) params.set("tier", filters.tier);
  if (filters.q) params.set("q", filters.q);
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export function catalogHref(
  basePath: string,
  filters: CatalogFilters,
  options?: { omitSpecies?: boolean },
): string {
  const qs = catalogQueryString(filters, options);
  return qs ? `${basePath}?${qs}` : basePath;
}
