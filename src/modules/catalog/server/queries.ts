import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { ProductRow, Species } from "@/database/types";
import {
  CATALOG_PAGE_SIZE,
  type CatalogFilters,
} from "@/modules/catalog/filters";

export async function getFeaturedProducts(limit = 6): Promise<ProductRow[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("getFeaturedProducts:", error);
    return [];
  }
}

export async function getProducts(params?: {
  species?: Species;
  limit?: number;
}): Promise<ProductRow[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    let query = supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (params?.species) {
      query = query.eq("species", params.species);
    }
    if (params?.limit) {
      query = query.limit(params.limit);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("getProducts:", error);
    return [];
  }
}

export type CatalogResult = {
  products: ProductRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  rangeStart: number;
  rangeEnd: number;
};

export type CategoryFacet = {
  id: string;
  name: string;
  slug: string;
  species: Species;
};

export type BrandFacet = {
  id: string;
  name: string;
  slug: string;
};

export type CatalogFacets = {
  categories: CategoryFacet[];
  brands: BrandFacet[];
};

export type ProductDetail = {
  product: ProductRow;
  category: { id: string; name: string; slug: string } | null;
  brand: { id: string; name: string; slug: string; logo_url: string | null } | null;
};

function emptyCatalog(page: number): CatalogResult {
  return {
    products: [],
    total: 0,
    page,
    pageSize: CATALOG_PAGE_SIZE,
    totalPages: 1,
    rangeStart: 0,
    rangeEnd: 0,
  };
}

export async function getCatalogProducts(filters: CatalogFilters): Promise<CatalogResult> {
  if (!hasSupabaseEnv) return emptyCatalog(filters.page);

  try {
    const supabase = await createClient();

    let categoryId: string | undefined;
    if (filters.category) {
      const { data: category, error } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", filters.category)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      if (!category) return emptyCatalog(filters.page);
      categoryId = category.id;
    }

    let brandId: string | undefined;
    if (filters.brand) {
      const { data: brand, error } = await supabase
        .from("brands")
        .select("id")
        .eq("slug", filters.brand)
        .eq("is_active", true)
        .maybeSingle();
      if (error) throw error;
      if (!brand) return emptyCatalog(filters.page);
      brandId = brand.id;
    }

    let query = supabase
      .from("products")
      .select("*", { count: "exact" })
      .eq("is_active", true);

    if (filters.species) query = query.eq("species", filters.species);
    if (categoryId) query = query.eq("category_id", categoryId);
    if (brandId) query = query.eq("brand_id", brandId);
    if (filters.tier) query = query.eq("tier", filters.tier);

    if (filters.q) {
      const term = `%${filters.q.replace(/[%_,()]/g, " ").trim()}%`;
      query = query.ilike("name", term);
    }

    if (filters.sort === "price_asc") {
      query = query.order("default_price", { ascending: true, nullsFirst: false });
    } else if (filters.sort === "price_desc") {
      query = query.order("default_price", { ascending: false, nullsFirst: false });
    } else if (filters.sort === "name_asc") {
      query = query.order("name", { ascending: true });
    } else {
      query = query.order("sort_order", { ascending: true }).order("name", { ascending: true });
    }

    const from = (filters.page - 1) * CATALOG_PAGE_SIZE;
    const to = from + CATALOG_PAGE_SIZE - 1;
    const { data, error, count } = await query.range(from, to);
    if (error) throw error;

    const total = count ?? data?.length ?? 0;
    return {
      products: data ?? [],
      total,
      page: filters.page,
      pageSize: CATALOG_PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE)),
      rangeStart: total === 0 ? 0 : from + 1,
      rangeEnd: total === 0 ? 0 : Math.min(from + CATALOG_PAGE_SIZE, total),
    };
  } catch (error) {
    console.error("getCatalogProducts:", error);
    return emptyCatalog(filters.page);
  }
}

export async function getCatalogFacets(): Promise<CatalogFacets> {
  if (!hasSupabaseEnv) return { categories: [], brands: [] };

  try {
    const supabase = await createClient();
    const [categoriesRes, brandsRes] = await Promise.all([
      supabase
        .from("categories")
        .select("id,name,slug,species")
        .eq("is_active", true)
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("brands")
        .select("id,name,slug")
        .eq("is_active", true)
        .order("name", { ascending: true }),
    ]);

    if (categoriesRes.error) throw categoriesRes.error;
    if (brandsRes.error) throw brandsRes.error;

    return {
      categories: categoriesRes.data ?? [],
      brands: brandsRes.data ?? [],
    };
  } catch (error) {
    console.error("getCatalogFacets:", error);
    return { categories: [], brands: [] };
  }
}

export const getProductBySlug = cache(async (slug: string): Promise<ProductDetail | null> => {
  if (!hasSupabaseEnv) return null;

  try {
    const supabase = await createClient();
    const { data: product, error } = await supabase
      .from("products")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error) throw error;
    if (!product) return null;

    const [categoryRes, brandRes] = await Promise.all([
      product.category_id
        ? supabase
            .from("categories")
            .select("id,name,slug")
            .eq("id", product.category_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      product.brand_id
        ? supabase
            .from("brands")
            .select("id,name,slug,logo_url")
            .eq("id", product.brand_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);

    if (categoryRes.error) throw categoryRes.error;
    if (brandRes.error) throw brandRes.error;

    return {
      product,
      category: categoryRes.data,
      brand: brandRes.data,
    };
  } catch (error) {
    console.error("getProductBySlug:", error);
    return null;
  }
});

export async function getRelatedProducts(product: ProductRow, limit = 4): Promise<ProductRow[]> {
  if (!hasSupabaseEnv) return [];

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .eq("species", product.species)
      .neq("id", product.id)
      .order("sort_order", { ascending: true })
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error("getRelatedProducts:", error);
    return [];
  }
}
