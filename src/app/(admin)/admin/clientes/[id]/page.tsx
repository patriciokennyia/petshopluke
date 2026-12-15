import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatARS } from "@/lib/money";
import { isValidPhone, toWhatsAppNumber } from "@/lib/phone";
import { whatsappLink } from "@/lib/whatsapp";
import { getCustomerDetail } from "@/modules/customers/server/queries";
import { ORDER_STATUS_LABEL, orderStatusBadge } from "@/modules/orders/status";

export const metadata: Metadata = { title: "Cliente" };
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" });

function formatDate(value: string | null): string {
  return value ? shortDateFormatter.format(new Date(value)) : "—";
}

export default async function AdminClienteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getCustomerDetail(id);
  if (!detail) notFound();

  const { customer, orders, stats } = detail;
  const canWhatsApp = isValidPhone(customer.phone_normalized);
  const waHref = whatsappLink(
    toWhatsAppNumber(customer.phone_normalized),
    `¡Hola ${customer.full_name}! Te escribimos de PetShop Luke.`,
  );

  const infoRows = [
    { Icon: Phone, label: "Teléfono", value: customer.phone_raw ?? customer.phone_normalized },
    { Icon: Mail, label: "Email", value: customer.email ?? "—" },
    { Icon: MapPin, label: "Dirección habitual", value: customer.default_address ?? "—" },
    { Icon: ShoppingBag, label: "Primer pedido", value: formatDate(customer.first_order_at) },
  ];

  return (
    <div className="space-y-6">
      <Link
        href="/admin/clientes"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a clientes
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{customer.full_name}</h1>
          <p className="text-sm text-neutral-muted">
            {customer.phone_raw ?? customer.phone_normalized}
            {customer.email ? ` · ${customer.email}` : ""}
          </p>
        </div>
        {canWhatsApp ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "primary" })}
          >
            <MessageCircle className="h-4 w-4" aria-hidden />
            Escribir por WhatsApp
          </a>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-neutral-muted">Pedidos</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand-espresso">
            {stats.totalOrders}
          </p>
          <p className="text-xs text-neutral-muted">
            {stats.cancelledOrders} cancelados
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-neutral-muted">Entregados</p>
          <p className="mt-2 font-display text-3xl font-bold text-brand-espresso">
            {stats.deliveredOrders}
          </p>
          <p className="text-xs text-neutral-muted">Pedidos completados</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-neutral-muted">Total entregado</p>
          <p className="mt-2 font-display text-2xl font-bold text-brand-saddle">
            {stats.deliveredRevenue > 0 ? formatARS(stats.deliveredRevenue) : "—"}
          </p>
          <p className="text-xs text-neutral-muted">Suma de pedidos entregados</p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.7fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 text-lg">Datos de contacto</h2>
            <ul className="space-y-3 text-sm">
              {infoRows.map(({ Icon, label, value }) => (
                <li key={label} className="flex items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-green-forest" aria-hidden />
                  <div>
                    <p className="text-xs text-neutral-muted">{label}</p>
                    <p className="text-brand-espresso">{value}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-neutral-line pt-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-muted">Cliente desde</span>
                <span>{formatDate(customer.created_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-muted">Último pedido</span>
                <span>{formatDate(customer.last_order_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-neutral-muted">WhatsApp</span>
                <Badge variant={customer.whatsapp_opt_in ? "olive" : "outline"}>
                  {customer.whatsapp_opt_in ? "Acepta" : "Sin datos"}
                </Badge>
              </div>
            </div>

            {customer.notes ? (
              <div className="mt-4 border-t border-neutral-line pt-3 text-sm">
                <p className="text-xs text-neutral-muted">Notas</p>
                <p className="whitespace-pre-line text-brand-espresso">{customer.notes}</p>
              </div>
            ) : null}
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-neutral-line px-5 py-4">
            <h2 className="text-lg">Historial de pedidos</h2>
            <span className="text-sm text-neutral-muted">
              {orders.length} {orders.length === 1 ? "pedido" : "pedidos"}
            </span>
          </div>

          {orders.length === 0 ? (
            <p className="p-6 text-sm text-neutral-muted">Todavía no tiene pedidos.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Pedido</th>
                    <th className="px-4 py-3 font-semibold">Estado</th>
                    <th className="px-4 py-3 font-semibold">Fecha</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const badge = orderStatusBadge(order.status);
                    return (
                      <tr key={order.id} className="border-b border-neutral-line/60 last:border-0">
                        <td className="px-4 py-3 font-display font-semibold text-brand-espresso">
                          {order.orderNumber}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={badge.variant} className={badge.className}>
                            {ORDER_STATUS_LABEL[order.status]}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-neutral-muted">
                          {dateFormatter.format(new Date(order.createdAt))}
                        </td>
                        <td className="px-4 py-3">
                          {order.total !== null ? formatARS(order.total) : "A cotizar"}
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
          )}
        </Card>
      </div>
    </div>
  );
}
