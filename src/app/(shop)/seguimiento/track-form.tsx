"use client";

import * as React from "react";
import { PackageSearch, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatARS } from "@/lib/money";
import { ORDER_STATUS_LABEL, orderStatusBadge } from "@/modules/orders/status";
import { trackOrderAction, type TrackState } from "@/app/(shop)/seguimiento/actions";

const initialState: TrackState = {};

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
});

function fieldError(errors: Record<string, string[]> | undefined, key: string) {
  return errors?.[key]?.[0];
}

export function TrackForm() {
  const [state, formAction, pending] = React.useActionState(trackOrderAction, initialState);
  const order = state.order ?? null;
  const badge = order ? orderStatusBadge(order.status) : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
      <Card className="h-fit p-5">
        <h2 className="mb-1 text-xl">Consultá tu pedido</h2>
        <p className="mb-4 text-sm text-neutral-muted">
          Ingresá el número de pedido y el teléfono con el que lo hiciste.
        </p>
        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="orderNumber">Número de pedido</Label>
            <Input
              id="orderNumber"
              name="orderNumber"
              placeholder="PL-000001"
              required
              autoComplete="off"
              className="uppercase"
            />
            {fieldError(state.fieldErrors, "orderNumber") ? (
              <p className="mt-1 text-xs text-danger">
                {fieldError(state.fieldErrors, "orderNumber")}
              </p>
            ) : null}
          </div>

          <div>
            <Label htmlFor="phone">Teléfono / WhatsApp</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              placeholder="11 2345 6789"
            />
            {fieldError(state.fieldErrors, "phone") ? (
              <p className="mt-1 text-xs text-danger">{fieldError(state.fieldErrors, "phone")}</p>
            ) : null}
          </div>

          {state.error ? (
            <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
              {state.error}
            </p>
          ) : null}

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={pending}>
            <Search className="h-4 w-4" aria-hidden />
            {pending ? "Buscando..." : "Buscar pedido"}
          </Button>
        </form>
      </Card>

      <div>
        {order && badge ? (
          <Card className="space-y-5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-line pb-4">
              <div>
                <p className="text-xs text-neutral-muted">Pedido</p>
                <p className="font-display text-xl font-semibold text-brand-espresso">
                  {order.orderNumber}
                </p>
              </div>
              <Badge variant={badge.variant} className={badge.className}>
                {ORDER_STATUS_LABEL[order.status]}
              </Badge>
            </div>

            {order.createdAt ? (
              <p className="text-sm text-neutral-muted">
                Realizado el {dateFormatter.format(new Date(order.createdAt))}
              </p>
            ) : null}

            <ul className="divide-y divide-neutral-line">
              {order.items.map((item, index) => (
                <li key={`${item.name}-${index}`} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-brand-espresso">{item.name}</p>
                    <p className="text-xs text-neutral-muted">
                      {item.presentation ?? "—"} · Cantidad {item.quantity}
                    </p>
                  </div>
                  <div className="text-right text-sm">
                    {item.lineTotal !== null ? (
                      <p className="font-semibold text-brand-saddle">{formatARS(item.lineTotal)}</p>
                    ) : (
                      <p className="text-neutral-muted">A confirmar</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-1 border-t border-neutral-line pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-neutral-muted">Subtotal</span>
                <span>{order.subtotal !== null ? formatARS(order.subtotal) : "A confirmar"}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-muted">Total</span>
                <span className="font-display text-lg font-bold text-brand-saddle">
                  {order.total !== null ? formatARS(order.total) : "A confirmar"}
                </span>
              </div>
              <p className="pt-2 text-xs text-neutral-muted">
                Los precios son orientativos hasta confirmar disponibilidad. Te contactamos por
                WhatsApp para coordinar el pago y la entrega.
              </p>
            </div>
          </Card>
        ) : (
          <Card className="flex h-full flex-col items-center justify-center gap-3 p-12 text-center">
            <PackageSearch className="h-10 w-10 text-brand-camel" aria-hidden />
            <p className="font-display text-lg text-brand-espresso">Seguí tu pedido</p>
            <p className="max-w-xs text-sm text-neutral-muted">
              Completá número y teléfono para ver el estado y el detalle de tu pedido.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
