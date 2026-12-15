"use client";

import * as React from "react";
import Link from "next/link";
import { ImageOff, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatARS } from "@/lib/money";
import { useCart } from "@/modules/cart/cart-context";
import { checkoutAction, type CheckoutState } from "@/app/(shop)/carrito/actions";

const initialState: CheckoutState = {};

function fieldError(errors: Record<string, string[]> | undefined, key: string) {
  return errors?.[key]?.[0];
}

export function CartView() {
  const { items, ready, setQuantity, removeItem, clear, totalCount } = useCart();
  const [state, formAction, pending] = React.useActionState(checkoutAction, initialState);
  const [deliveryMethod, setDeliveryMethod] = React.useState<"pickup" | "delivery">("pickup");

  React.useEffect(() => {
    if (state.ok) clear();
  }, [state.ok, clear]);

  if (!ready) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner />
      </div>
    );
  }

  if (state.ok) {
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-forest/10">
          <ShoppingBag className="h-7 w-7 text-green-forest" aria-hidden />
        </div>
        <h2 className="text-2xl">Pedido registrado</h2>
        <p className="text-sm text-neutral-muted">
          Tu número de pedido es{" "}
          <span className="font-display font-semibold text-brand-espresso">{state.orderNumber}</span>.
          Guardalo para consultar el estado.
        </p>
        <p className="text-sm text-neutral-muted">
          Ahora enviá el pedido por WhatsApp para que coordinemos disponibilidad y precio final.
        </p>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
          {state.whatsappUrl ? (
            <Button
              variant="primary"
              size="lg"
              onClick={() => window.open(state.whatsappUrl, "_blank", "noopener,noreferrer")}
            >
              Enviar por WhatsApp
            </Button>
          ) : null}
          <Link href="/seguimiento">
            <Button variant="outline" size="lg" className="w-full">
              Seguir mi pedido
            </Button>
          </Link>
          <Link href="/catalogo">
            <Button variant="ghost" size="lg" className="w-full">
              Seguir comprando
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-3 p-12 text-center">
        <ShoppingBag className="h-10 w-10 text-brand-camel" aria-hidden />
        <p className="font-display text-lg text-brand-espresso">Tu carrito está vacío</p>
        <p className="text-sm text-neutral-muted">
          Agregá productos del catálogo y coordinamos todo por WhatsApp.
        </p>
        <Link href="/catalogo" className="pt-2">
          <Button variant="primary">Ver catálogo</Button>
        </Link>
      </Card>
    );
  }

  const hasUnknownPrice = items.some((item) => item.price === null);
  const subtotal = items.reduce((acc, item) => acc + (item.price ?? 0) * item.quantity, 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="space-y-4">
        {items.map((item) => (
          <Card key={item.productId} className="flex gap-4 p-4">
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-sand/40">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-neutral-muted/60">
                  <ImageOff className="h-6 w-6" aria-hidden />
                </div>
              )}
            </div>

            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-brand-espresso">
                    {item.name}
                  </h3>
                  {item.presentation ? (
                    <p className="text-xs text-neutral-muted">{item.presentation}</p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="rounded-full p-1.5 text-neutral-muted transition-colors hover:bg-danger/10 hover:text-danger"
                  aria-label={`Quitar ${item.name}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                <div className="inline-flex items-center rounded-pill border border-neutral-line">
                  <button
                    type="button"
                    onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    className="flex h-8 w-8 items-center justify-center text-brand-espresso hover:text-brand-saddle"
                    aria-label="Restar uno"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    className="flex h-8 w-8 items-center justify-center text-brand-espresso hover:text-brand-saddle"
                    aria-label="Sumar uno"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </div>
                <span className="text-sm font-semibold text-brand-saddle">
                  {item.price !== null
                    ? formatARS(item.price * item.quantity)
                    : "Precio a confirmar"}
                </span>
              </div>
            </div>
          </Card>
        ))}

        <Card className="space-y-2 p-4 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-neutral-muted">Productos</span>
            <span className="font-semibold">{totalCount}</span>
          </div>
          {!hasUnknownPrice ? (
            <div className="flex items-center justify-between">
              <span className="text-neutral-muted">Subtotal estimado</span>
              <span className="font-display text-lg font-bold text-brand-saddle">
                {formatARS(subtotal)}
              </span>
            </div>
          ) : null}
          <p className="text-xs text-neutral-muted">
            Los precios son orientativos. Confirmamos disponibilidad y valor final por WhatsApp.
          </p>
        </Card>
      </div>

      <Card className="h-fit p-5">
        <h2 className="mb-4 text-xl">Datos del pedido</h2>
        <form action={formAction} className="space-y-4">
          <input
            type="hidden"
            name="items"
            value={JSON.stringify(
              items.map((item) => ({
                productId: item.productId,
                name: item.name,
                presentation: item.presentation,
                quantity: item.quantity,
              })),
            )}
          />

          <div>
            <Label htmlFor="fullName">Nombre y apellido</Label>
            <Input id="fullName" name="fullName" required autoComplete="name" />
            {fieldError(state.fieldErrors, "fullName") ? (
              <p className="mt-1 text-xs text-danger">{fieldError(state.fieldErrors, "fullName")}</p>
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

          <div>
            <Label htmlFor="email">Email (opcional)</Label>
            <Input id="email" name="email" type="email" autoComplete="email" />
            {fieldError(state.fieldErrors, "email") ? (
              <p className="mt-1 text-xs text-danger">{fieldError(state.fieldErrors, "email")}</p>
            ) : null}
          </div>

          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium text-brand-espresso">Entrega</legend>
            <div className="flex gap-3">
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-neutral-line px-3 py-2 text-sm has-[:checked]:border-green-forest has-[:checked]:bg-green-forest/5">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="pickup"
                  checked={deliveryMethod === "pickup"}
                  onChange={() => setDeliveryMethod("pickup")}
                />
                Retiro / coordinar
              </label>
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-neutral-line px-3 py-2 text-sm has-[:checked]:border-green-forest has-[:checked]:bg-green-forest/5">
                <input
                  type="radio"
                  name="deliveryMethod"
                  value="delivery"
                  checked={deliveryMethod === "delivery"}
                  onChange={() => setDeliveryMethod("delivery")}
                />
                Envío
              </label>
            </div>
          </fieldset>

          {deliveryMethod === "delivery" ? (
            <div className="space-y-4">
              <div>
                <Label htmlFor="deliveryZone">Zona</Label>
                <select
                  id="deliveryZone"
                  name="deliveryZone"
                  className="flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink transition-colors focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Elegí una zona
                  </option>
                  <option value="CABA">CABA</option>
                  <option value="Vicente López">Vicente López</option>
                  <option value="Olivos">Olivos</option>
                </select>
                {fieldError(state.fieldErrors, "deliveryAddress") ? (
                  <p className="mt-1 text-xs text-danger">
                    {fieldError(state.fieldErrors, "deliveryAddress")}
                  </p>
                ) : null}
              </div>
              <div>
                <Label htmlFor="deliveryAddress">Dirección</Label>
                <Input
                  id="deliveryAddress"
                  name="deliveryAddress"
                  autoComplete="street-address"
                  placeholder="Calle, número, piso/depto"
                />
              </div>
            </div>
          ) : null}

          <div>
            <Label htmlFor="customerNotes">Comentarios (opcional)</Label>
            <Textarea
              id="customerNotes"
              name="customerNotes"
              rows={3}
              placeholder="Horario, referencias, productos a consultar..."
            />
          </div>

          {state.error ? (
            <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
              {state.error}
            </p>
          ) : null}

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={pending}>
            {pending ? "Enviando..." : "Confirmar pedido"}
          </Button>
          <p className="text-center text-xs text-neutral-muted">
            No se cobra online. Coordinamos el pago por WhatsApp.
          </p>
        </form>
      </Card>
    </div>
  );
}
