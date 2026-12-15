import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { Database } from "@/database/types";
import type { Species } from "@/modules/catalog/constants";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type BrandRow = Database["public"]["Tables"]["brands"]["Row"];

export type AdminProductItem = {
  id: string;
  name: string;
  species: ProductRow["species"];
  tier: ProductRow["tier"];
  presentation: string | null;
  defaultPrice: number | null;
  isPriceVisible: boolean;
  availability: ProductRow["availability"];
  isActive: boolean;
  categoryName: string | null;
  brandName: string | null;
};

export async function getAdminProducts(params?: {
  q?: string;
  species?: Species;
  active?: "all" | "active" | "inactive";
}): Promise<AdminProductItem[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    const term = (params?.q ?? "").replace(/[(),*]/g, " ").trim();

    let query = supabase
      .from("products")
      .select("id,name,species,tier,presentation,default_price,is_price_visible,availability,is_active,category_id,brand_id")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (term) query = query.ilike("name", `%${term}%`);
    if (params?.species) query = query.eq("species", params.species);
    if (params?.active === "active") query = query.eq("is_active", true);
    if (params?.active === "inactive") query = query.eq("is_active", false);

    const { data: products, error } = await query;
    if (error) throw error;

    const rows = products ?? [];
    const categoryIds = [...new Set(rows.map((p) => p.category_id).filter((v): v is string => Boolean(v)))];
    const brandIds = [...new Set(rows.map((p) => p.brand_id).filter((v): v is string => Boolean(v)))];

    const [categoriesRes, brandsRes] = await Promise.all([
      categoryIds.length > 0
        ? supabase.from("categories").select("id,name").in("id", categoryIds)
        : Promise.resolve({ data: [] as Pick<CategoryRow, "id" | "name">[] }),
      brandIds.length > 0
        ? supabase.from("brands").select("id,name").in("id", brandIds)
        : Promise.resolve({ data: [] as Pick<BrandRow, "id" | "name">[] }),
    ]);

    const categoryMap = new Map((categoriesRes.data ?? []).map((c) => [c.id, c.name]));
    const brandMap = new Map((brandsRes.data ?? []).map((b) => [b.id, b.name]));

    return rows.map((p) => ({
      id: p.id,
      name: p.name,
      species: p.species,
      tier: p.tier,
      presentation: p.presentation,
      defaultPrice: p.default_price,
      isPriceVisible: p.is_price_visible,
      availability: p.availability,
      isActive: p.is_active,
      categoryName: p.category_id ? categoryMap.get(p.category_id) ?? null : null,
      brandName: p.brand_id ? brandMap.get(p.brand_id) ?? null : null,
    }));
  } catch (error) {
    console.error("getAdminProducts:", error);
    return [];
  }
}

export async function getProductById(id: string): Promise<ProductRow | null> {
  if (!hasSupabaseEnv) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ?? null;
  } catch (error) {
    console.error("getProductById:", error);
    return null;
  }
}

export async function getCatalogOptions(): Promise<{
  categories: Pick<CategoryRow, "id" | "name" | "is_active">[];
  brands: Pick<BrandRow, "id" | "name" | "is_active">[];
}> {
  if (!hasSupabaseEnv) return { categories: [], brands: [] };
  try {
    const supabase = await createClient();
    const [categoriesRes, brandsRes] = await Promise.all([
      supabase.from("categories").select("id,name,is_active").order("name"),
      supabase.from("brands").select("id,name,is_active").order("name"),
    ]);
    return { categories: categoriesRes.data ?? [], brands: brandsRes.data ?? [] };
  } catch (error) {
    console.error("getCatalogOptions:", error);
    return { categories: [], brands: [] };
  }
}

export async function getTaxonomy(): Promise<{
  categories: CategoryRow[];
  brands: BrandRow[];
}> {
  if (!hasSupabaseEnv) return { categories: [], brands: [] };
  try {
    const supabase = await createClient();
    const [categoriesRes, brandsRes] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order").order("name"),
      supabase.from("brands").select("*").order("name"),
    ]);
    return { categories: categoriesRes.data ?? [], brands: brandsRes.data ?? [] };
  } catch (error) {
    console.error("getTaxonomy:", error);
    return { categories: [], brands: [] };
  }
}
