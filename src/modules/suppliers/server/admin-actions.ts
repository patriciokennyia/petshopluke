"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/modules/staff/server/auth";

function checkbox(formData: FormData, name: string): boolean {
  return formData.getAll(name).includes("on");
}

function parseMoney(value: FormDataEntryValue | null): number | null {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function parseOptionalInt(value: unknown): number | null {
  const raw = String(value ?? "").trim();
  if (raw === "") return null;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function fail(path: string, message: string): never {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function dbMessage(error: { message: string }, fallback: string): string {
  if (/duplicate key|unique/i.test(error.message)) {
    return "Ese producto ya está asociado al proveedor.";
  }
  return fallback;
}

const supplierSchema = z.object({
  name: z.string().trim().min(2, "El nombre es obligatorio."),
  contactName: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  whatsapp: z.string().trim().optional(),
  email: z.string().trim().email("El email no es válido.").optional().or(z.literal("")),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

function buildSupplierPayload(formData: FormData) {
  const parsed = supplierSchema.safeParse({
    name: formData.get("name") ?? "",
    contactName: formData.get("contactName") ?? "",
    phone: formData.get("phone") ?? "",
    whatsapp: formData.get("whatsapp") ?? "",
    email: formData.get("email") ?? "",
    address: formData.get("address") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const d = parsed.data;
  return {
    ok: true as const,
    payload: {
      name: d.name,
      contact_name: d.contactName || null,
      phone: d.phone || null,
      whatsapp: d.whatsapp || null,
      email: d.email || null,
      address: d.address || null,
      notes: d.notes || null,
      is_active: checkbox(formData, "isActive"),
    },
  };
}

export async function createSupplierAction(formData: FormData) {
  await requireAdmin();
  const built = buildSupplierPayload(formData);
  if (!built.ok) fail("/admin/proveedores/nuevo", built.message);

  let insertError: { message: string } | null = null;
  let newId: string | null = null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("suppliers")
      .insert(built.payload)
      .select("id")
      .single();
    insertError = error;
    newId = data?.id ?? null;
  } catch (error) {
    console.error("createSupplierAction:", error);
    fail("/admin/proveedores/nuevo", "No se pudo crear el proveedor.");
  }

  if (insertError || !newId) {
    fail("/admin/proveedores/nuevo", insertError ? dbMessage(insertError, "No se pudo crear el proveedor.") : "No se pudo crear el proveedor.");
  }

  revalidatePath("/admin/proveedores");
  redirect(`/admin/proveedores/${newId}`);
}

export async function updateSupplierAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) fail("/admin/proveedores", "Proveedor inválido.");

  const built = buildSupplierPayload(formData);
  if (!built.ok) fail(`/admin/proveedores/${id}`, built.message);

  let updateError: { message: string } | null = null;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("suppliers").update(built.payload).eq("id", id);
    updateError = error;
  } catch (error) {
    console.error("updateSupplierAction:", error);
    fail(`/admin/proveedores/${id}`, "No se pudo actualizar el proveedor.");
  }

  if (updateError) fail(`/admin/proveedores/${id}`, dbMessage(updateError, "No se pudo actualizar el proveedor."));

  revalidatePath("/admin/proveedores");
  revalidatePath(`/admin/proveedores/${id}`);
  redirect(`/admin/proveedores/${id}?ok=1`);
}

export async function toggleSupplierAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const next = formData.get("next") === "true";
  if (!id) return;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("suppliers").update({ is_active: next }).eq("id", id);
    if (error) throw error;
    revalidatePath("/admin/proveedores");
    revalidatePath(`/admin/proveedores/${id}`);
  } catch (error) {
    console.error("toggleSupplierAction:", error);
  }
}

const supplierProductSchema = z.object({
  productId: z.string().uuid("Seleccioná un producto."),
  supplierSku: z.string().trim().optional(),
  currency: z
    .string()
    .trim()
    .regex(/^[a-zA-Z]{3}$/, "La moneda debe tener 3 letras.")
    .optional()
    .or(z.literal("")),
  availability: z.enum(["available", "on_request", "out_of_stock"]).optional().or(z.literal("")),
  leadTimeDays: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

function buildSupplierProductPayload(formData: FormData, supplierId: string) {
  const parsed = supplierProductSchema.safeParse({
    productId: formData.get("productId") ?? "",
    supplierSku: formData.get("supplierSku") ?? "",
    currency: formData.get("currency") ?? "",
    availability: formData.get("availability") ?? "",
    leadTimeDays: formData.get("leadTimeDays") ?? "",
    notes: formData.get("notes") ?? "",
  });

  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const d = parsed.data;
  return {
    ok: true as const,
    payload: {
      supplier_id: supplierId,
      product_id: d.productId,
      supplier_sku: d.supplierSku || null,
      cost_price: parseMoney(formData.get("costPrice")),
      currency: (d.currency || "ARS").toUpperCase(),
      availability: d.availability || null,
      lead_time_days: parseOptionalInt(d.leadTimeDays),
      is_preferred: checkbox(formData, "isPreferred"),
      notes: d.notes || null,
    },
  };
}

export async function addSupplierProductAction(formData: FormData) {
  await requireAdmin();
  const supplierId = String(formData.get("supplierId") ?? "");
  if (!supplierId) fail("/admin/proveedores", "Proveedor inválido.");

  const built = buildSupplierProductPayload(formData, supplierId);
  if (!built.ok) fail(`/admin/proveedores/${supplierId}`, built.message);

  const payload = {
    ...built.payload,
    last_checked_at: checkbox(formData, "checkedToday") ? new Date().toISOString() : null,
  };

  let insertError: { message: string } | null = null;
  try {
    const supabase = await createClient();
    const { error } = await supabase.from("supplier_products").insert(payload);
    insertError = error;
  } catch (error) {
    console.error("addSupplierProductAction:", error);
    fail(`/admin/proveedores/${supplierId}`, "No se pudo asociar el producto.");
  }

  if (insertError) {
    fail(`/admin/proveedores/${supplierId}`, dbMessage(insertError, "No se pudo asociar el producto."));
  }

  revalidatePath("/admin/proveedores");
  revalidatePath(`/admin/proveedores/${supplierId}`);
  redirect(`/admin/proveedores/${supplierId}?ok=1`);
}

export async function updateSupplierProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const supplierId = String(formData.get("supplierId") ?? "");
  if (!id || !supplierId) fail("/admin/proveedores", "Asociación inválida.");

  const built = buildSupplierProductPayload(formData, supplierId);
  if (!built.ok) fail(`/admin/proveedores/${supplierId}`, built.message);

  const updatePayload = {
    supplier_sku: built.payload.supplier_sku,
    cost_price: built.payload.cost_price,
    currency: built.payload.currency,
    availability: built.payload.availability,
    lead_time_days: built.payload.lead_time_days,
    is_preferred: built.payload.is_preferred,
    notes: built.payload.notes,
    ...(checkbox(formData, "checkedToday") ? { last_checked_at: new Date().toISOString() } : {}),
  };

  let updateError: { message: string } | null = null;
  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("supplier_products")
      .update(updatePayload)
      .eq("id", id)
      .eq("supplier_id", supplierId);
    updateError = error;
  } catch (error) {
    console.error("updateSupplierProductAction:", error);
    fail(`/admin/proveedores/${supplierId}`, "No se pudo actualizar la asociación.");
  }

  if (updateError) {
    fail(`/admin/proveedores/${supplierId}`, dbMessage(updateError, "No se pudo actualizar la asociación."));
  }

  revalidatePath(`/admin/proveedores/${supplierId}`);
  redirect(`/admin/proveedores/${supplierId}?ok=1`);
}

export async function removeSupplierProductAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const supplierId = String(formData.get("supplierId") ?? "");
  if (!id || !supplierId) fail("/admin/proveedores", "Asociación inválida.");

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("supplier_products")
      .delete()
      .eq("id", id)
      .eq("supplier_id", supplierId);
    if (error) throw error;
    revalidatePath("/admin/proveedores");
    revalidatePath(`/admin/proveedores/${supplierId}`);
  } catch (error) {
    console.error("removeSupplierProductAction:", error);
    fail(`/admin/proveedores/${supplierId}`, "No se pudo quitar el producto.");
  }

  redirect(`/admin/proveedores/${supplierId}?ok=1`);
}
