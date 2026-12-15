import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Save, StickyNote } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatARS } from "@/lib/money";
import { toWhatsAppNumber } from "@/lib/phone";
import { whatsappLink } from "@/lib/whatsapp";
import { getOrderDetail } from "@/modules/orders/server/admin-queries";
import {
  addInternalNoteAction,
  markWhatsappSentAction,
  updateOrderPricingAction,
  updateOrderStatusAction,
} from "@/modules/orders/server/admin-actions";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABEL,
  orderStatusBadge,
  type OrderStatus,
} from "@/modules/orders/status";

export const metadata: Metadata = { title: "Pedido" };
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function AdminPedidoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getOrderDetail(id);
  if (!detail) notFound();

  const { order, customer, items, history, notes } = detail;
  const badge = orderStatusBadge(order.status);

  const deliveryLabel =
    order.delivery_method === "delivery"
      ? "Envío"
      : order.delivery_method === "pickup"
        ? "Retiro / a coordinar"
        : "Sin definir";

  const waLines = items.map((item) => {
    const price = item.unit_price !== null ? ` — ${formatARS(item.unit_price)}` : "";
    return `• ${item.quantity} x ${item.product_name_snapshot}${
      item.presentation_snapshot ? ` (${item.presentation_snapshot})` : ""
    }${price}`;
  });
  const waMessage = [
    `¡Hola ${customer?.full_name ?? ""}! Te paso el detalle del pedido ${order.order_number}:`,
    "",
    ...waLines,
    "",
    order.total !== null ? `Total: ${formatARS(order.total)}` : "Total a confirmar",
    "",
    "Quedamos atentos para coordinar el pago y la entrega. ¡Gracias!",
  ].join("\n");
  const waUrl = whatsappLink(toWhatsAppNumber(customer?.phone_normalized ?? ""), waMessage);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/pedidos"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a pedidos
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl">{order.order_number}</h1>
            <Badge variant={badge.variant} className={badge.className}>
              {ORDER_STATUS_LABEL[order.status]}
            </Badge>
          </div>
          <p className="text-sm text-neutral-muted">
            Creado el {dateFormatter.format(new Date(order.created_at))}
          </p>
        </div>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({ variant: "primary" })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden />
          Enviar por WhatsApp
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="flex items-center justify-between border-b border-neutral-line px-5 py-4">
              <h2 className="text-lg">Productos</h2>
              <span className="text-sm text-neutral-muted">{items.length} ítems</span>
            </div>
            <form action={updateOrderPricingAction} className="space-y-4 p-5">
              <input type="hidden" name="orderId" value={order.id} />
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="grid items-center gap-3 rounded-xl border border-neutral-line p-3 sm:grid-cols-[1fr_7rem_7rem]"
                  >
                    <input type="hidden" name="itemId" value={item.id} />
                    <div>
                      <p className="font-medium text-brand-espresso">{item.product_name_snapshot}</p>
                      <p className="text-xs text-neutral-muted">
                        {item.presentation_snapshot ?? "—"} · Cantidad {item.quantity}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor={`price_${item.id}`} className="text-xs">
                        Precio unitario
                      </Label>
                      <Input
                        id={`price_${item.id}`}
                        name={`price_${item.id}`}
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.01"
                        defaultValue={item.unit_price ?? ""}
                        placeholder="0"
                      />
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-muted">Subtotal</p>
                      <p className="font-semibold text-brand-saddle">
                        {item.line_total !== null ? formatARS(item.line_total) : "—"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-line pt-4">
                <div className="text-sm">
                  <span className="text-neutral-muted">Total del pedido: </span>
                  <span className="font-display text-lg font-bold text-brand-saddle">
                    {order.total !== null ? formatARS(order.total) : "A cotizar"}
                  </span>
                </div>
                <Button type="submit" variant="secondary">
                  <Save className="h-4 w-4" aria-hidden />
                  Guardar precios
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 text-lg">Historial de estados</h2>
            {history.length === 0 ? (
              <p className="text-sm text-neutral-muted">Sin cambios de estado todavía.</p>
            ) : (
              <ol className="space-y-3">
                {history.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3 text-sm">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-green-forest" />
                    <div>
                      <p className="font-medium text-brand-espresso">
                        {ORDER_STATUS_LABEL[entry.status]}
                      </p>
                      <p className="text-xs text-neutral-muted">
                        {dateFormatter.format(new Date(entry.created_at))}
                        {entry.comment ? ` · ${entry.comment}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="space-y-3 p-5">
            <h2 className="text-lg">Cliente</h2>
            <div>
              <p className="font-medium text-brand-espresso">{customer?.full_name ?? "—"}</p>
              <p className="text-sm text-neutral-muted">{customer?.phone_raw ?? customer?.phone_normalized}</p>
              {customer?.email ? (
                <p className="text-sm text-neutral-muted">{customer.email}</p>
              ) : null}
            </div>
            <div className="border-t border-neutral-line pt-3 text-sm">
              <p className="text-neutral-muted">Entrega</p>
              <p className="font-medium text-brand-espresso">{deliveryLabel}</p>
              {order.delivery_method === "delivery" ? (
                <p className="text-neutral-muted">
                  {order.delivery_address ?? "—"}
                  {order.delivery_zone ? ` (${order.delivery_zone})` : ""}
                </p>
              ) : null}
            </div>
            {order.customer_notes ? (
              <div className="border-t border-neutral-line pt-3 text-sm">
                <p className="text-neutral-muted">Comentarios del cliente</p>
                <p className="whitespace-pre-line">{order.customer_notes}</p>
              </div>
            ) : null}
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="text-lg">Cambiar estado</h2>
            <form action={updateOrderStatusAction} className="space-y-3">
              <input type="hidden" name="orderId" value={order.id} />
              <select
                name="status"
                defaultValue={order.status}
                className="flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25"
              >
                {ORDER_STATUSES.map((s: OrderStatus) => (
                  <option key={s} value={s}>
                    {ORDER_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <Button type="submit" variant="primary" className="w-full">
                Actualizar estado
              </Button>
            </form>
            <form action={markWhatsappSentAction}>
              <input type="hidden" name="orderId" value={order.id} />
              <Button type="submit" variant="outline" size="sm" className="w-full">
                Marcar WhatsApp como enviado
              </Button>
            </form>
            {order.whatsapp_sent_at ? (
              <p className="text-xs text-neutral-muted">
                Enviado el {dateFormatter.format(new Date(order.whatsapp_sent_at))}
              </p>
            ) : null}
          </Card>

          <Card className="space-y-3 p-5">
            <h2 className="flex items-center gap-2 text-lg">
              <StickyNote className="h-4 w-4" aria-hidden />
              Notas internas
            </h2>
            {notes.length === 0 ? (
              <p className="text-sm text-neutral-muted">Sin notas todavía.</p>
            ) : (
              <ul className="space-y-2">
                {notes.map((note) => (
                  <li key={note.id} className="rounded-lg bg-brand-sand/30 p-3 text-sm">
                    <p className="whitespace-pre-line">{note.body}</p>
                    <p className="mt-1 text-xs text-neutral-muted">
                      {dateFormatter.format(new Date(note.created_at))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <form action={addInternalNoteAction} className="space-y-2">
              <input type="hidden" name="orderId" value={order.id} />
              <Textarea name="body" rows={2} placeholder="Agregar una nota interna..." required />
              <Button type="submit" variant="outline" size="sm" className="w-full">
                Guardar nota
              </Button>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
