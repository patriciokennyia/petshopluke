"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/modules/staff/server/auth";
import { ORDER_STATUSES, type OrderStatus } from "@/modules/orders/status";

function isStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as string[]).includes(value);
}

function revalidateOrder(id: string) {
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin/pedidos");
  revalidatePath("/admin");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireStaff();
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!orderId || !isStatus(status)) return;

  try {
    const supabase = await createClient();
    const patch: {
      status: OrderStatus;
      confirmed_at?: string;
      delivered_at?: string;
      cancelled_at?: string;
    } = { status };
    const now = new Date().toISOString();
    if (status === "confirmed") patch.confirmed_at = now;
    if (status === "delivered") patch.delivered_at = now;
    if (status === "cancelled") patch.cancelled_at = now;

    const { error } = await supabase.from("orders").update(patch).eq("id", orderId);
    if (error) throw error;
    revalidateOrder(orderId);
  } catch (error) {
    console.error("updateOrderStatusAction:", error);
  }
}

export async function updateOrderPricingAction(formData: FormData) {
  await requireStaff();
  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;

  try {
    const supabase = await createClient();
    const itemIds = formData.getAll("itemId").map(String);

    for (const itemId of itemIds) {
      const raw = String(formData.get(`price_${itemId}`) ?? "")
        .trim()
        .replace(",", ".");
      const hasValue = raw !== "";
      const price = hasValue ? Number(raw) : null;
      if (hasValue && (price === null || !Number.isFinite(price) || price < 0)) continue;

      const { error } = await supabase
        .from("order_items")
        .update({ unit_price: price, price_confirmed: hasValue })
        .eq("id", itemId)
        .eq("order_id", orderId);
      if (error) throw error;
    }

    const { data: items, error: itemsError } = await supabase
      .from("order_items")
      .select("unit_price,quantity")
      .eq("order_id", orderId);
    if (itemsError) throw itemsError;

    const rows = items ?? [];
    const allPriced = rows.length > 0 && rows.every((item) => item.unit_price !== null);
    const subtotal = rows.reduce((acc, item) => acc + (item.unit_price ?? 0) * item.quantity, 0);

    const { data: current, error: currentError } = await supabase
      .from("orders")
      .select("status")
      .eq("id", orderId)
      .maybeSingle();
    if (currentError) throw currentError;

    const patch: {
      subtotal: number | null;
      total: number | null;
      status?: OrderStatus;
    } = allPriced ? { subtotal, total: subtotal } : { subtotal: null, total: null };

    if (allPriced && current && (current.status === "pending" || current.status === "in_review")) {
      patch.status = "price_quoted";
    }

    const { error: orderError } = await supabase.from("orders").update(patch).eq("id", orderId);
    if (orderError) throw orderError;

    revalidateOrder(orderId);
  } catch (error) {
    console.error("updateOrderPricingAction:", error);
  }
}

export async function addInternalNoteAction(formData: FormData) {
  const staff = await requireStaff();
  const orderId = String(formData.get("orderId") ?? "");
  const body = String(formData.get("body") ?? "").trim();
  if (!orderId || !body) return;

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("internal_notes").insert({
      order_id: orderId,
      author_id: staff.id,
      body,
    });
    if (error) throw error;
    revalidateOrder(orderId);
  } catch (error) {
    console.error("addInternalNoteAction:", error);
  }
}

export async function markWhatsappSentAction(formData: FormData) {
  await requireStaff();
  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("orders")
      .update({ whatsapp_sent_at: new Date().toISOString() })
      .eq("id", orderId);
    if (error) throw error;
    revalidateOrder(orderId);
  } catch (error) {
    console.error("markWhatsappSentAction:", error);
  }
}
