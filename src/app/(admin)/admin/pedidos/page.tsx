import type { Metadata } from "next";
import Link from "next/link";
import { Check, ClipboardList, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatARS } from "@/lib/money";
import { getOrders } from "@/modules/orders/server/admin-queries";
import { updateOrderStatusAction } from "@/modules/orders/server/admin-actions";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  orderStatusBadge,
  type OrderStatus,
} from "@/modules/orders/status";

export const metadata: Metadata = { title: "Pedidos" };
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

const FLOW: OrderStatus[] = [
  "pending",
  "in_review",
  "price_quoted",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
];

function milestoneReached(current: OrderStatus, target: OrderStatus): boolean {
  if (current === "cancelled") return false;
  return FLOW.indexOf(current) >= FLOW.indexOf(target);
}

function QuickStatusButton({
  orderId,
  status,
  label,
  done,
}: {
  orderId: string;
  status: OrderStatus;
  label: string;
  done: boolean;
}) {
  return (
    <form action={updateOrderStatusAction}>
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="status" value={status} />
      <button
        type="submit"
        disabled={done}
        className={[
          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
          done
            ? "cursor-default border-green-forest/30 bg-green-forest/10 text-green-forest"
            : "border-neutral-line text-neutral-muted hover:border-green-forest/40 hover:text-brand-espresso",
        ].join(" ")}
      >
        <Check className="h-3.5 w-3.5" aria-hidden />
        {label}
      </button>
    </form>
  );
}

function resolveStatus(value?: string): OrderStatus | "all" {
  if (value && (ORDER_STATUSES as string[]).includes(value)) return value as OrderStatus;
  return "all";
}

export default async function AdminPedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const status = resolveStatus(sp.status);
  const q = sp.q ?? "";
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;

  const result = await getOrders({ status, q, page });

  const pageLink = (target: number) => {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (q) params.set("q", q);
    params.set("page", String(target));
    return `/admin/pedidos?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">Pedidos</h1>
          <p className="text-sm text-neutral-muted">
            {result.total} {result.total === 1 ? "pedido" : "pedidos"} en total.
          </p>
        </div>
      </div>

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3" action="/admin/pedidos">
          <div className="min-w-40">
            <label htmlFor="status" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Estado
            </label>
            <select
              id="status"
              name="status"
              defaultValue={status}
              className="flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25"
            >
              <option value="all">Todos</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Buscar
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Nº pedido, nombre o teléfono" />
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden />
            Filtrar
          </Button>
        </form>
      </Card>

      {result.items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <ClipboardList className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">No hay pedidos</p>
          <p className="text-sm text-neutral-muted">
            Cuando un cliente confirme un pedido, va a aparecer acá.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pedido</th>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Total</th>
                  <th className="px-4 py-3 font-semibold">Fecha</th>
                  <th className="px-4 py-3 font-semibold">Marcar</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {result.items.map((order) => {
                  const badge = orderStatusBadge(order.status);
                  return (
                    <tr key={order.id} className="border-b border-neutral-line/60 last:border-0">
                      <td className="px-4 py-3 font-display font-semibold text-brand-espresso">
                        {order.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{order.customerName}</div>
                        <div className="text-xs text-neutral-muted">{order.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={badge.variant} className={badge.className}>
                          {ORDER_STATUS_LABEL[order.status]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        {order.total !== null ? formatARS(order.total) : "A cotizar"}
                      </td>
                      <td className="px-4 py-3 text-neutral-muted">
                        {dateFormatter.format(new Date(order.createdAt))}
                      </td>
                      <td className="px-4 py-3">
                        {order.status === "cancelled" ? (
                          <span className="text-xs text-neutral-muted">—</span>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            <QuickStatusButton
                              orderId={order.id}
                              status="in_review"
                              label="Revisado"
                              done={milestoneReached(order.status, "in_review")}
                            />
                            <QuickStatusButton
                              orderId={order.id}
                              status="shipped"
                              label="Enviado"
                              done={milestoneReached(order.status, "shipped")}
                            />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/admin/pedidos/${order.id}`}
                          className="font-medium text-green-forest hover:underline"
                        >
                          Ver
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {result.totalPages > 1 ? (
        <div className="flex items-center justify-between text-sm">
          <span className="text-neutral-muted">
            Página {result.page} de {result.totalPages}
          </span>
          <div className="flex gap-2">
            {result.page > 1 ? (
              <Link href={pageLink(result.page - 1)}>
                <Button variant="outline" size="sm">
                  Anterior
                </Button>
              </Link>
            ) : null}
            {result.page < result.totalPages ? (
              <Link href={pageLink(result.page + 1)}>
                <Button variant="outline" size="sm">
                  Siguiente
                </Button>
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
