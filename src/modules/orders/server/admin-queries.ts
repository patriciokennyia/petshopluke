import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { Database } from "@/database/types";
import type { OrderStatus } from "@/modules/orders/status";

type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];
type OrderItemRow = Database["public"]["Tables"]["order_items"]["Row"];
type HistoryRow = Database["public"]["Tables"]["order_status_history"]["Row"];
type NoteRow = Database["public"]["Tables"]["internal_notes"]["Row"];

export type OrderListItem = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  total: number | null;
  customerName: string;
  customerPhone: string;
};

export type OrderListResult = {
  items: OrderListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const PAGE_SIZE = 20;

export async function getOrders(params: {
  status?: OrderStatus | "all";
  q?: string;
  page?: number;
}): Promise<OrderListResult> {
  const page = Math.max(1, params.page ?? 1);
  const empty: OrderListResult = {
    items: [],
    total: 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: 1,
  };
  if (!hasSupabaseEnv) return empty;

  try {
    const supabase = await createClient();
    const term = (params.q ?? "").replace(/[(),*]/g, " ").trim();

    let customerIds: string[] = [];
    if (term) {
      const { data: customers, error: cErr } = await supabase
        .from("customers")
        .select("id")
        .or(`full_name.ilike.%${term}%,phone_normalized.ilike.%${term}%`)
        .limit(100);
      if (cErr) throw cErr;
      customerIds = (customers ?? []).map((c) => c.id);
    }

    let query = supabase
      .from("orders")
      .select("id,order_number,status,created_at,total,customer_id", { count: "exact" })
      .order("created_at", { ascending: false });

    if (params.status && params.status !== "all") {
      query = query.eq("status", params.status);
    }

    if (term) {
      const filters = [`order_number.ilike.%${term}%`];
      if (customerIds.length > 0) {
        filters.push(`customer_id.in.(${customerIds.join(",")})`);
      }
      query = query.or(filters.join(","));
    }

    const from = (page - 1) * PAGE_SIZE;
    const { data: orders, count, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    const rows = orders ?? [];
    const ids = [...new Set(rows.map((o) => o.customer_id))];
    let customersById = new Map<string, CustomerRow>();
    if (ids.length > 0) {
      const { data: customers, error: cErr2 } = await supabase
        .from("customers")
        .select("*")
        .in("id", ids);
      if (cErr2) throw cErr2;
      customersById = new Map((customers ?? []).map((c) => [c.id, c]));
    }

    const total = count ?? rows.length;
    return {
      items: rows.map((o) => {
        const customer = customersById.get(o.customer_id);
        return {
          id: o.id,
          orderNumber: o.order_number,
          status: o.status,
          createdAt: o.created_at,
          total: o.total,
          customerName: customer?.full_name ?? "—",
          customerPhone: customer?.phone_normalized ?? "",
        };
      }),
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  } catch (error) {
    console.error("getOrders:", error);
    return empty;
  }
}

export type OrderDetail = {
  order: OrderRow;
  customer: CustomerRow | null;
  items: OrderItemRow[];
  history: HistoryRow[];
  notes: NoteRow[];
};

export async function getOrderDetail(id: string): Promise<OrderDetail | null> {
  if (!hasSupabaseEnv) return null;
  try {
    const supabase = await createClient();
    const { data: order, error } = await supabase
      .from("orders")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!order) return null;

    const [customerRes, itemsRes, historyRes, notesRes] = await Promise.all([
      supabase.from("customers").select("*").eq("id", order.customer_id).maybeSingle(),
      supabase.from("order_items").select("*").eq("order_id", id).order("created_at"),
      supabase
        .from("order_status_history")
        .select("*")
        .eq("order_id", id)
        .order("created_at", { ascending: false }),
      supabase
        .from("internal_notes")
        .select("*")
        .eq("order_id", id)
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false }),
    ]);

    return {
      order,
      customer: customerRes.data ?? null,
      items: itemsRes.data ?? [],
      history: historyRes.data ?? [],
      notes: notesRes.data ?? [],
    };
  } catch (error) {
    console.error("getOrderDetail:", error);
    return null;
  }
}

export async function getRecentOrders(limit = 6): Promise<OrderListItem[]> {
  if (!hasSupabaseEnv) return [];

  try {
    const supabase = await createClient();
    const { data: orders, error } = await supabase
      .from("orders")
      .select("id,order_number,status,created_at,total,customer_id")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;

    const rows = orders ?? [];
    const ids = [...new Set(rows.map((o) => o.customer_id))];
    let customersById = new Map<string, CustomerRow>();
    if (ids.length > 0) {
      const { data: customers, error: cErr } = await supabase
        .from("customers")
        .select("*")
        .in("id", ids);
      if (cErr) throw cErr;
      customersById = new Map((customers ?? []).map((c) => [c.id, c]));
    }

    return rows.map((o) => {
      const customer = customersById.get(o.customer_id);
      return {
        id: o.id,
        orderNumber: o.order_number,
        status: o.status,
        createdAt: o.created_at,
        total: o.total,
        customerName: customer?.full_name ?? "—",
        customerPhone: customer?.phone_normalized ?? "",
      };
    });
  } catch (error) {
    console.error("getRecentOrders:", error);
    return [];
  }
}
