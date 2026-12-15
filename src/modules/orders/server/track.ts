import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { normalizePhone } from "@/lib/phone";
import type { OrderStatus } from "@/modules/orders/status";

export type TrackedOrderItem = {
  name: string;
  presentation: string | null;
  quantity: number;
  unitPrice: number | null;
  lineTotal: number | null;
};

export type TrackedOrder = {
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  subtotal: number | null;
  total: number | null;
  items: TrackedOrderItem[];
};

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Consulta de seguimiento segura: exige número de pedido + teléfono.
 * Usa la RPC `get_order_by_number` (security definer, expuesta a anon).
 */
export async function trackOrder(orderNumber: string, phone: string): Promise<TrackedOrder | null> {
  if (!hasSupabaseEnv) return null;

  const phoneNormalized = normalizePhone(phone);
  if (!phoneNormalized) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("get_order_by_number", {
      p_number: orderNumber.trim(),
      p_phone: phoneNormalized,
    });
    if (error) throw error;
    if (!data || typeof data !== "object" || Array.isArray(data)) return null;

    const raw = data as Record<string, unknown>;
    const itemsRaw = Array.isArray(raw.items) ? raw.items : [];

    return {
      orderNumber: asString(raw.order_number),
      status: asString(raw.status) as OrderStatus,
      createdAt: asString(raw.created_at),
      subtotal: asNumber(raw.subtotal),
      total: asNumber(raw.total),
      items: itemsRaw.map((item) => {
        const row = (item ?? {}) as Record<string, unknown>;
        return {
          name: asString(row.name),
          presentation: typeof row.presentation === "string" ? row.presentation : null,
          quantity: asNumber(row.quantity) ?? 0,
          unitPrice: asNumber(row.unit_price),
          lineTotal: asNumber(row.line_total),
        };
      }),
    };
  } catch (error) {
    console.error("trackOrder:", error);
    return null;
  }
}
