import "server-only";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseEnv } from "@/lib/env";
import { ORDER_STATUSES, type OrderStatus } from "@/modules/orders/status";

export interface DashboardStats {
  products: number;
  categories: number;
  customers: number;
  totalOrders: number;
  statusCounts: Record<OrderStatus, number>;
  deliveredRevenue: number;
}

function emptyStatusCounts(): Record<OrderStatus, number> {
  return ORDER_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<OrderStatus, number>,
  );
}

const EMPTY_STATS: DashboardStats = {
  products: 0,
  categories: 0,
  customers: 0,
  totalOrders: 0,
  statusCounts: emptyStatusCounts(),
  deliveredRevenue: 0,
};

export async function getDashboardStats(): Promise<DashboardStats> {
  if (!hasSupabaseEnv) return EMPTY_STATS;

  try {
    const supabase = await createClient();
    const count = { count: "exact" as const, head: true };

    const [products, categories, customers, orders] = await Promise.all([
      supabase.from("products").select("*", count).eq("is_active", true),
      supabase.from("categories").select("*", count).eq("is_active", true),
      supabase.from("customers").select("*", count),
      supabase.from("orders").select("status,total"),
    ]);

    if (orders.error) throw orders.error;

    const statusCounts = emptyStatusCounts();
    let deliveredRevenue = 0;

    for (const order of orders.data ?? []) {
      statusCounts[order.status] += 1;
      if (order.status === "delivered" && order.total !== null) {
        deliveredRevenue += Number(order.total);
      }
    }

    return {
      products: products.count ?? 0,
      categories: categories.count ?? 0,
      customers: customers.count ?? 0,
      totalOrders: orders.data?.length ?? 0,
      statusCounts,
      deliveredRevenue,
    };
  } catch (error) {
    console.error("getDashboardStats:", error);
    return EMPTY_STATS;
  }
}
