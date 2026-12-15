import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  Package,
  Plus,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatARS } from "@/lib/money";
import { getRecentOrders } from "@/modules/orders/server/admin-queries";
import { getDashboardStats } from "@/modules/orders/server/queries";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  orderStatusBadge,
  type OrderStatus,
} from "@/modules/orders/status";

export const metadata: Metadata = { title: "Dashboard" };

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

const STATUS_DOT: Record<OrderStatus, string> = {
  pending: "bg-brand-camel",
  in_review: "bg-neutral-muted",
  price_quoted: "bg-green-sage",
  confirmed: "bg-green-forest",
  preparing: "bg-green-olive",
  shipped: "bg-green-olive",
  delivered: "bg-brand-espresso",
  cancelled: "bg-danger",
};

export default async function AdminDashboardPage() {
  const [stats, recent] = await Promise.all([getDashboardStats(), getRecentOrders(6)]);

  const pending = stats.statusCounts.pending + stats.statusCounts.in_review;
  const inProgress =
    stats.statusCounts.price_quoted +
    stats.statusCounts.confirmed +
    stats.statusCounts.preparing +
    stats.statusCounts.shipped;
  const delivered = stats.statusCounts.delivered;

  const cards = [
    {
      label: "Pendientes",
      value: pending,
      hint: "Requieren atención",
      Icon: Clock,
    },
    {
      label: "En curso",
      value: inProgress,
      hint: "Cotizados, confirmados o preparando",
      Icon: ClipboardList,
    },
    {
      label: "Entregados",
      value: delivered,
      hint: stats.deliveredRevenue > 0 ? formatARS(stats.deliveredRevenue) : "Sin ventas registradas",
      Icon: CheckCircle2,
    },
    {
      label: "Clientes",
      value: stats.customers,
      hint: "Con datos de contacto",
      Icon: Users,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">Dashboard</h1>
          <p className="text-sm text-neutral-muted">
            {stats.totalOrders} {stats.totalOrders === 1 ? "pedido" : "pedidos"} ·{" "}
            {stats.products} productos activos · {stats.categories} categorías
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className={buttonVariants({ variant: "primary" })}>
          <Plus className="h-4 w-4" aria-hidden />
          Nuevo producto
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, hint, Icon }) => (
          <Card key={label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm text-neutral-muted">{label}</p>
                <p className="mt-2 font-display text-3xl font-bold text-brand-espresso">
                  {value}
                </p>
                <p className="text-xs text-neutral-muted">{hint}</p>
              </div>
              <span className="rounded-full bg-green-sage/40 p-2.5 text-green-forest">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-line px-5 py-4">
            <h2 className="text-lg">Pedidos recientes</h2>
            <Link
              href="/admin/pedidos"
              className="inline-flex items-center gap-1 text-sm font-semibold text-green-forest hover:underline"
            >
              Ver todos
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="mx-auto h-8 w-8 text-brand-camel" aria-hidden />
              <p className="mt-2 text-sm text-neutral-muted">
                Todavía no hay pedidos. Cuando entre el primero, aparece acá.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-line/60">
              {recent.map((order) => {
                const badge = orderStatusBadge(order.status);
                return (
                  <li key={order.id}>
                    <Link
                      href={`/admin/pedidos/${order.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-brand-sand/20"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display font-semibold text-brand-espresso">
                          {order.orderNumber} · {order.customerName}
                        </p>
                        <p className="text-xs text-neutral-muted">
                          {dateFormatter.format(new Date(order.createdAt))}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={badge.variant} className={badge.className}>
                          {ORDER_STATUS_LABEL[order.status]}
                        </Badge>
                        <span className="min-w-20 text-right text-sm font-semibold text-brand-saddle">
                          {order.total !== null ? formatARS(order.total) : "A cotizar"}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-lg">Estado de pedidos</h2>
            <ul className="mt-3 space-y-1">
              {ORDER_STATUSES.map((status) => (
                <li key={status}>
                  <Link
                    href={`/admin/pedidos?status=${status}`}
                    className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors hover:bg-brand-sand/30"
                  >
                    <span className="flex items-center gap-2 text-neutral-body">
                      <span
                        className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`}
                        aria-hidden
                      />
                      {ORDER_STATUS_LABEL[status]}
                    </span>
                    <span className="font-semibold tabular-nums text-brand-espresso">
                      {stats.statusCounts[status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="text-lg">Accesos rápidos</h2>
            <Link
              href="/admin/pedidos"
              className={buttonVariants({
                variant: "outline",
                className: "w-full justify-between",
              })}
            >
              Ver pedidos
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/admin/clientes"
              className={buttonVariants({
                variant: "outline",
                className: "w-full justify-between",
              })}
            >
              Ver clientes
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href="/admin/productos"
              className={buttonVariants({
                variant: "outline",
                className: "w-full justify-between",
              })}
            >
              Gestionar productos
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
