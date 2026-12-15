import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import type { Database } from "@/database/types";
import type { OrderStatus } from "@/modules/orders/status";

type CustomerRow = Database["public"]["Tables"]["customers"]["Row"];

export type CustomerListItem = {
  id: string;
  fullName: string;
  phoneNormalized: string;
  phoneRaw: string | null;
  email: string | null;
  ordersCount: number;
  lastOrderAt: string | null;
  createdAt: string;
};

export type CustomerListResult = {
  items: CustomerListItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const PAGE_SIZE = 20;

export async function getCustomers(params: {
  q?: string;
  page?: number;
}): Promise<CustomerListResult> {
  const page = Math.max(1, params.page ?? 1);
  const empty: CustomerListResult = {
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

    let query = supabase
      .from("customers")
      .select("*", { count: "exact" })
      .order("last_order_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (term) {
      query = query.or(
        `full_name.ilike.%${term}%,phone_normalized.ilike.%${term}%,phone_raw.ilike.%${term}%,email.ilike.%${term}%`,
      );
    }

    const from = (page - 1) * PAGE_SIZE;
    const { data: customers, count, error } = await query.range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    const rows = customers ?? [];
    const ids = rows.map((c) => c.id);
    const ordersByCustomer = new Map<string, number>();

    if (ids.length > 0) {
      const { data: orderRows, error: ordersError } = await supabase
        .from("orders")
        .select("customer_id")
        .in("customer_id", ids);
      if (ordersError) throw ordersError;
      for (const order of orderRows ?? []) {
        ordersByCustomer.set(
          order.customer_id,
          (ordersByCustomer.get(order.customer_id) ?? 0) + 1,
        );
      }
    }

    const total = count ?? rows.length;

    return {
      items: rows.map((customer) => ({
        id: customer.id,
        fullName: customer.full_name,
        phoneNormalized: customer.phone_normalized,
        phoneRaw: customer.phone_raw,
        email: customer.email,
        ordersCount: ordersByCustomer.get(customer.id) ?? 0,
        lastOrderAt: customer.last_order_at,
        createdAt: customer.created_at,
      })),
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    };
  } catch (error) {
    console.error("getCustomers:", error);
    return empty;
  }
}

export type CustomerOrderSummary = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  createdAt: string;
  total: number | null;
};

export type CustomerDetail = {
  customer: CustomerRow;
  orders: CustomerOrderSummary[];
  stats: {
    totalOrders: number;
    deliveredOrders: number;
    cancelledOrders: number;
    deliveredRevenue: number;
  };
};

export async function getCustomerDetail(id: string): Promise<CustomerDetail | null> {
  if (!hasSupabaseEnv) return null;

  try {
    const supabase = await createClient();
    const { data: customer, error } = await supabase
      .from("customers")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!customer) return null;

    const { data: orders, error: ordersError } = await supabase
      .from("orders")
      .select("id,order_number,status,created_at,total")
      .eq("customer_id", id)
      .order("created_at", { ascending: false });
    if (ordersError) throw ordersError;

    const rows = orders ?? [];
    const stats = {
      totalOrders: rows.length,
      deliveredOrders: 0,
      cancelledOrders: 0,
      deliveredRevenue: 0,
    };

    for (const order of rows) {
      if (order.status === "delivered") {
        stats.deliveredOrders += 1;
        if (order.total !== null) stats.deliveredRevenue += Number(order.total);
      }
      if (order.status === "cancelled") stats.cancelledOrders += 1;
    }

    return {
      customer,
      orders: rows.map((order) => ({
        id: order.id,
        orderNumber: order.order_number,
        status: order.status,
        createdAt: order.created_at,
        total: order.total,
      })),
      stats,
    };
  } catch (error) {
    console.error("getCustomerDetail:", error);
    return null;
  }
}
