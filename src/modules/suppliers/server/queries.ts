import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { Database } from "@/database/types";

type SupplierRow = Database["public"]["Tables"]["suppliers"]["Row"];
type SupplierProductRow = Database["public"]["Tables"]["supplier_products"]["Row"];
type Availability = Database["public"]["Enums"]["availability_status"];

export type SupplierListItem = Pick<
  SupplierRow,
  "id" | "name" | "contact_name" | "phone" | "whatsapp" | "email" | "is_active"
> & { productCount: number };

export type SupplierProductItem = {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productSku: string | null;
  productPresentation: string | null;
  productActive: boolean;
  supplierSku: SupplierProductRow["supplier_sku"];
  costPrice: SupplierProductRow["cost_price"];
  currency: string;
  availability: Availability | null;
  leadTimeDays: number | null;
  lastCheckedAt: string | null;
  isPreferred: boolean;
  notes: string | null;
  updatedAt: string;
};

export async function getSuppliers(q?: string): Promise<SupplierListItem[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    const term = (q ?? "").replace(/[(),*]/g, " ").trim();

    let query = supabase
      .from("suppliers")
      .select("id,name,contact_name,phone,whatsapp,email,is_active")
      .order("is_active", { ascending: false })
      .order("name", { ascending: true });

    if (term) {
      query = query.or(
        `name.ilike.%${term}%,contact_name.ilike.%${term}%,email.ilike.%${term}%`,
      );
    }

    const { data, error } = await query;
    if (error) throw error;

    const rows = data ?? [];
    const ids = rows.map((s) => s.id);
    const countMap = new Map<string, number>();

    if (ids.length > 0) {
      const { data: links, error: linksError } = await supabase
        .from("supplier_products")
        .select("supplier_id")
        .in("supplier_id", ids);
      if (linksError) throw linksError;
      for (const link of links ?? []) {
        countMap.set(link.supplier_id, (countMap.get(link.supplier_id) ?? 0) + 1);
      }
    }

    return rows.map((supplier) => ({
      ...supplier,
      productCount: countMap.get(supplier.id) ?? 0,
    }));
  } catch (error) {
    console.error("getSuppliers:", error);
    return [];
  }
}

export async function getSupplierById(id: string): Promise<SupplierRow | null> {
  if (!hasSupabaseEnv) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("suppliers").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ?? null;
  } catch (error) {
    console.error("getSupplierById:", error);
    return null;
  }
}

export async function getSupplierProducts(supplierId: string): Promise<SupplierProductItem[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    const { data: links, error } = await supabase
      .from("supplier_products")
      .select("*")
      .eq("supplier_id", supplierId)
      .order("is_preferred", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw error;

    const rows = links ?? [];
    const productIds = [...new Set(rows.map((row) => row.product_id))];
    const products =
      productIds.length > 0
        ? (
            await supabase
              .from("products")
              .select("id,name,slug,sku,presentation,is_active")
              .in("id", productIds)
          ).data ?? []
        : [];
    const productMap = new Map(products.map((product) => [product.id, product]));

    return rows.map((row) => {
      const product = productMap.get(row.product_id);
      return {
        id: row.id,
        productId: row.product_id,
        productName: product?.name ?? "Producto eliminado",
        productSlug: product?.slug ?? "",
        productSku: product?.sku ?? null,
        productPresentation: product?.presentation ?? null,
        productActive: product?.is_active ?? false,
        supplierSku: row.supplier_sku,
        costPrice: row.cost_price,
        currency: row.currency,
        availability: row.availability,
        leadTimeDays: row.lead_time_days,
        lastCheckedAt: row.last_checked_at,
        isPreferred: row.is_preferred,
        notes: row.notes,
        updatedAt: row.updated_at,
      };
    });
  } catch (error) {
    console.error("getSupplierProducts:", error);
    return [];
  }
}

export async function getSupplierProductOptions(
  supplierId: string,
): Promise<{ id: string; name: string; sku: string | null; presentation: string | null }[]> {
  if (!hasSupabaseEnv) return [];
  try {
    const supabase = await createClient();
    const [productsRes, linksRes] = await Promise.all([
      supabase
        .from("products")
        .select("id,name,sku,presentation")
        .eq("is_active", true)
        .order("name"),
      supabase.from("supplier_products").select("product_id").eq("supplier_id", supplierId),
    ]);
    if (productsRes.error) throw productsRes.error;
    if (linksRes.error) throw linksRes.error;

    const linked = new Set((linksRes.data ?? []).map((row) => row.product_id));
    return (productsRes.data ?? []).filter((product) => !linked.has(product.id));
  } catch (error) {
    console.error("getSupplierProductOptions:", error);
    return [];
  }
}
