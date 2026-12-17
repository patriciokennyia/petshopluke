"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/modules/staff/server/auth";
import { slugify } from "@/modules/catalog/slug";

function checkbox(formData: FormData, name: string): boolean {
  return formData.getAll(name).includes("on");
}

function parseMoney(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function parseSort(value: FormDataEntryValue | null): number {
  const n = Number.parseInt(String(value ?? "0"), 10);
  return Number.isFinite(n) ? n : 0;
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function dbMessage(error: { message: string }): string {
  if (/duplicate key|unique/i.test(error.message)) {
    return "Ya existe un producto con ese slug o SKU.";
  }
  return "No se pudo guardar. Revisá los datos e intentá de nuevo.";
}

const productSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  slug: z.string().trim().optional(),
  species: z.enum(["dog", "cat", "general"]),
  tier: z.enum(["economy", "mid", "premium"]).optional().or(z.literal("")),
  availability: z.enum(["available", "on_request", "out_of_stock"]),
  presentation: z.string().trim().optional(),
  sku: z.string().trim().optional(),
  shortDescription: z.string().trim().optional(),
  description: z.string().trim().optional(),
  categoryId: z.string().uuid().optional().or(z.literal("")),
  brandId: z.string().uuid().optional().or(z.literal("")),
  imageUrl: z.string().trim().url("La URL de imagen no es válida.").optional().or(z.literal("")),
  priceNote: z.string().trim().optional(),
});

function buildProductPayload(formData: FormData) {
  const parsed = productSchema.safeParse({
    name: formData.get("name") ?? "",
    slug: formData.get("slug") ?? "",
    species: formData.get("species") ?? "",
    tier: formData.get("tier") ?? "",
    availability: formData.get("availability") ?? "",
    presentation: formData.get("presentation") ?? "",
    sku: formData.get("sku") ?? "",
    shortDescription: formData.get("shortDescription") ?? "",
    description: formData.get("description") ?? "",
    categoryId: formData.get("categoryId") ?? "",
    brandId: formData.get("brandId") ?? "",
    imageUrl: formData.get("imageUrl") ?? "",
    priceNote: formData.get("priceNote") ?? "",
  });

  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const d = parsed.data;
  const slug = (d.slug && slugify(d.slug)) || slugify(d.name);
  if (!slug) return { ok: false as const, message: "No pudimos generar el slug." };

  return {
    ok: true as const,
    payload: {
      name: d.name,
      slug,
      species: d.species,
      tier: d.tier ? d.tier : null,
      availability: d.availability,
      presentation: d.presentation || null,
      sku: d.sku || null,
      short_description: d.shortDescription || null,
      description: d.description || null,
      category_id: d.categoryId || null,
      brand_id: d.brandId || null,
      image_url: d.imageUrl || null,
      price_note: d.priceNote || null,
      default_price: parseMoney(formData.get("defaultPrice")),
      default_cost: parseMoney(formData.get("defaultCost")),
      is_price_visible: checkbox(formData, "isPriceVisible"),
      is_active: checkbox(formData, "isActive"),
      is_featured: checkbox(formData, "isFeatured"),
      sort_order: parseSort(formData.get("sortOrder")),
    },
  };
}

export async function createProductAction(formData: FormData) {
  await requireAdmin();
  const built = buildProductPayload(formData);
  if (!built.ok) fail("/admin/productos/nuevo", built.message);

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("products").insert(built.payload);
    if (error) fail("/admin/productos/nuevo", dbMessage(error));
  } catch (error) {
    console.error("createProductAction:", error);
    fail("/admin/productos/nuevo", "No se pudo crear el producto.");
  }

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  redirect("/admin/productos");
}

export async function updateProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) fail("/admin/productos", "Producto inválido.");

  const built = buildProductPayload(formData);
  if (!built.ok) fail(`/admin/productos/${id}`, built.message);

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("products").update(built.payload).eq("id", id);
    if (error) fail(`/admin/productos/${id}`, dbMessage(error));
  } catch (error) {
    console.error("updateProductAction:", error);
    fail(`/admin/productos/${id}`, "No se pudo actualizar el producto.");
  }

  revalidatePath("/admin/productos");
  revalidatePath(`/admin/productos/${id}`);
  revalidatePath("/catalogo");
  redirect("/admin/productos");
}

export async function deleteProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) fail("/admin/productos", "Producto inválido.");

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) fail("/admin/productos", dbMessage(error));
  } catch (error) {
    console.error("deleteProductAction:", error);
    fail("/admin/productos", "No se pudo eliminar el producto.");
  }

  revalidatePath("/admin/productos");
  revalidatePath("/catalogo");
  redirect("/admin/productos");
}

const categorySchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  species: z.enum(["dog", "cat", "general"]),
  description: z.string().trim().optional(),
});

export async function createCategoryAction(formData: FormData) {
  await requireAdmin();
  const parsed = categorySchema.safeParse({
    name: formData.get("name") ?? "",
    species: formData.get("species") ?? "",
    description: formData.get("description") ?? "",
  });
  if (!parsed.success) fail("/admin/productos/categorias", parsed.error.issues[0]?.message ?? "Datos inválidos.");

  const slug = slugify(parsed.data.name);
  if (!slug) fail("/admin/productos/categorias", "No pudimos generar el slug.");

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("categories").insert({
      name: parsed.data.name,
      slug,
      species: parsed.data.species,
      description: parsed.data.description || null,
    });
    if (error) {
      const msg = /duplicate key|unique/i.test(error.message)
        ? "Ya existe una categoría con ese nombre."
        : "No se pudo crear la categoría.";
      fail("/admin/productos/categorias", msg);
    }
  } catch (error) {
    console.error("createCategoryAction:", error);
    fail("/admin/productos/categorias", "No se pudo crear la categoría.");
  }

  revalidatePath("/admin/productos/categorias");
  revalidatePath("/catalogo");
  redirect("/admin/productos/categorias");
}

const brandSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  description: z.string().trim().optional(),
});

export async function createBrandAction(formData: FormData) {
  await requireAdmin();
  const parsed = brandSchema.safeParse({
    name: formData.get("name") ?? "",
    description: formData.get("description") ?? "",
  });
  if (!parsed.success) fail("/admin/productos/categorias", parsed.error.issues[0]?.message ?? "Datos inválidos.");

  const slug = slugify(parsed.data.name);
  if (!slug) fail("/admin/productos/categorias", "No pudimos generar el slug.");

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("brands").insert({
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
    });
    if (error) {
      const msg = /duplicate key|unique/i.test(error.message)
        ? "Ya existe una marca con ese nombre."
        : "No se pudo crear la marca.";
      fail("/admin/productos/categorias", msg);
    }
  } catch (error) {
    console.error("createBrandAction:", error);
    fail("/admin/productos/categorias", "No se pudo crear la marca.");
  }

  revalidatePath("/admin/productos/categorias");
  redirect("/admin/productos/categorias");
}

export async function toggleCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) return;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("categories").update({ is_active: next }).eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/productos/categorias");
    revalidatePath("/catalogo");
  } catch (error) {
    console.error("toggleCategoryAction:", error);
  }
}

export async function toggleBrandAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) return;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("brands").update({ is_active: next }).eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/productos/categorias");
    revalidatePath("/catalogo");
  } catch (error) {
    console.error("toggleBrandAction:", error);
  }
}
