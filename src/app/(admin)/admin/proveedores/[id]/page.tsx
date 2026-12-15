import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Package, Star } from "lucide-react";
import { SupplierForm } from "@/components/admin/supplier-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatARS } from "@/lib/money";
import { AVAILABILITY_LABEL, AVAILABILITY_OPTIONS } from "@/modules/catalog/constants";
import {
  getSupplierById,
  getSupplierProductOptions,
  getSupplierProducts,
} from "@/modules/suppliers/server/queries";
import {
  addSupplierProductAction,
  removeSupplierProductAction,
  toggleSupplierAction,
  updateSupplierAction,
  updateSupplierProductAction,
} from "@/modules/suppliers/server/admin-actions";

export const metadata: Metadata = { title: "Proveedor" };
export const dynamic = "force-dynamic";

const selectClass =
  "flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

const smallInputClass =
  "flex h-10 w-full rounded-xl border border-neutral-line bg-neutral-white px-3 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(value));
}

function formatCost(cost: number | null, currency: string) {
  if (cost === null) return "—";
  if (currency === "ARS") return formatARS(cost);
  return `${currency} ${new Intl.NumberFormat("es-AR").format(cost)}`;
}

export default async function ProveedorDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const { id } = await params;
  const { error, ok } = await searchParams;

  const supplier = await getSupplierById(id);
  if (!supplier) notFound();

  const [products, productOptions] = await Promise.all([
    getSupplierProducts(id),
    getSupplierProductOptions(id),
  ]);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/proveedores"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a proveedores
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{supplier.name}</h1>
          <p className="text-sm text-neutral-muted">
            {products.length} productos asociados · alta {formatDate(supplier.created_at)}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {supplier.is_active ? <Badge variant="olive">Activo</Badge> : <Badge variant="outline">Inactivo</Badge>}
          <form action={toggleSupplierAction}>
            <input type="hidden" name="id" value={supplier.id} />
            <input type="hidden" name="next" value={supplier.is_active ? "false" : "true"} />
            <Button type="submit" variant="outline" size="sm">
              {supplier.is_active ? "Desactivar" : "Activar"}
            </Button>
          </form>
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="rounded-lg bg-green-forest/10 px-3 py-2 text-sm text-green-forest" role="status">
          Cambios guardados.
        </p>
      ) : null}

      <SupplierForm action={updateSupplierAction} supplier={supplier} />

      <Card className="space-y-4 p-5">
        <div>
          <h2 className="text-lg">Productos asociados</h2>
          <p className="text-sm text-neutral-muted">
            Registrá costos, disponibilidad y plazos de entrega por producto.
          </p>
        </div>

        {productOptions.length === 0 ? (
          <p className="rounded-xl bg-brand-sand/30 px-4 py-3 text-sm text-neutral-muted">
            No quedan productos activos por asociar.
          </p>
        ) : (
          <form action={addSupplierProductAction} className="space-y-4 rounded-xl border border-neutral-line/70 p-4">
            <input type="hidden" name="supplierId" value={supplier.id} />
            <div className="flex items-center gap-2 text-sm font-semibold text-brand-espresso">
              <Package className="h-4 w-4" aria-hidden />
              Asociar producto
            </div>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="sm:col-span-2">
                <Label htmlFor="productId">Producto</Label>
                <select id="productId" name="productId" required className={selectClass} defaultValue="">
                  <option value="" disabled>
                    Seleccioná un producto
                  </option>
                  {productOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                      {option.presentation ? ` · ${option.presentation}` : ""}
                      {option.sku ? ` (${option.sku})` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="supplierSku">SKU proveedor</Label>
                <Input id="supplierSku" name="supplierSku" />
              </div>
              <div>
                <Label htmlFor="costPrice">Costo</Label>
                <Input id="costPrice" name="costPrice" type="number" inputMode="decimal" min="0" step="0.01" />
              </div>
              <div>
                <Label htmlFor="currency">Moneda</Label>
                <Input id="currency" name="currency" defaultValue="ARS" maxLength={3} />
              </div>
              <div>
                <Label htmlFor="availability">Disponibilidad</Label>
                <select id="availability" name="availability" className={selectClass} defaultValue="">
                  <option value="">Sin dato</option>
                  {AVAILABILITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="leadTimeDays">Plazo (días)</Label>
                <Input id="leadTimeDays" name="leadTimeDays" type="number" min="0" step="1" />
              </div>
              <div className="sm:col-span-2 xl:col-span-4">
                <Label htmlFor="notes">Notas</Label>
                <Textarea id="notes" name="notes" rows={2} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="isPreferred" />
                Proveedor preferido
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="checkedToday" />
                Revisado hoy
              </label>
              <Button type="submit" variant="primary" size="sm">
                Asociar producto
              </Button>
            </div>
          </form>
        )}

        {products.length === 0 ? (
          <p className="py-6 text-center text-sm text-neutral-muted">
            Todavía no hay productos asociados a este proveedor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-3 py-3 font-semibold">Producto</th>
                  <th className="px-3 py-3 font-semibold">SKU prov.</th>
                  <th className="px-3 py-3 font-semibold">Costo</th>
                  <th className="px-3 py-3 font-semibold">Disponibilidad</th>
                  <th className="px-3 py-3 font-semibold">Plazo</th>
                  <th className="px-3 py-3 font-semibold">Revisado</th>
                  <th className="px-3 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.id} className="border-b border-neutral-line/60 align-top last:border-0">
                    <td className="px-3 py-4">
                      <div className="flex items-start gap-2">
                        {item.isPreferred ? (
                          <Star className="mt-0.5 h-4 w-4 shrink-0 fill-brand-camel text-brand-camel" aria-label="Preferido" />
                        ) : null}
                        <div>
                          {item.productSlug ? (
                            <Link
                              href={`/admin/productos/${item.productId}`}
                              className="font-medium text-brand-espresso hover:text-green-forest"
                            >
                              {item.productName}
                            </Link>
                          ) : (
                            <span className="font-medium text-brand-espresso">{item.productName}</span>
                          )}
                          <div className="text-xs text-neutral-muted">
                            {[item.productPresentation, item.productSku].filter(Boolean).join(" · ") || "—"}
                            {item.productActive ? "" : " · inactivo"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4">{item.supplierSku ?? "—"}</td>
                    <td className="px-3 py-4">{formatCost(item.costPrice, item.currency)}</td>
                    <td className="px-3 py-4">
                      {item.availability ? (
                        <Badge variant="outline">{AVAILABILITY_LABEL[item.availability]}</Badge>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-3 py-4">{item.leadTimeDays === null ? "—" : `${item.leadTimeDays} días`}</td>
                    <td className="px-3 py-4">{formatDate(item.lastCheckedAt)}</td>
                    <td className="px-3 py-4">
                      <div className="flex flex-col items-end gap-2">
                        <details className="w-full max-w-md rounded-lg border border-neutral-line/70 p-3">
                          <summary className="cursor-pointer text-sm font-medium text-green-forest">Editar</summary>
                          <form action={updateSupplierProductAction} className="mt-3 space-y-3">
                            <input type="hidden" name="id" value={item.id} />
                            <input type="hidden" name="supplierId" value={supplier.id} />
                            <input type="hidden" name="productId" value={item.productId} />
                            <div className="grid gap-3 sm:grid-cols-2">
                              <div>
                                <Label htmlFor={`supplierSku-${item.id}`}>SKU proveedor</Label>
                                <Input
                                  id={`supplierSku-${item.id}`}
                                  name="supplierSku"
                                  defaultValue={item.supplierSku ?? ""}
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <Label htmlFor={`costPrice-${item.id}`}>Costo</Label>
                                <Input
                                  id={`costPrice-${item.id}`}
                                  name="costPrice"
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="0.01"
                                  defaultValue={item.costPrice ?? ""}
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <Label htmlFor={`currency-${item.id}`}>Moneda</Label>
                                <Input
                                  id={`currency-${item.id}`}
                                  name="currency"
                                  defaultValue={item.currency}
                                  maxLength={3}
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <Label htmlFor={`availability-${item.id}`}>Disponibilidad</Label>
                                <select
                                  id={`availability-${item.id}`}
                                  name="availability"
                                  defaultValue={item.availability ?? ""}
                                  className={smallInputClass}
                                >
                                  <option value="">Sin dato</option>
                                  {AVAILABILITY_OPTIONS.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <Label htmlFor={`leadTimeDays-${item.id}`}>Plazo (días)</Label>
                                <Input
                                  id={`leadTimeDays-${item.id}`}
                                  name="leadTimeDays"
                                  type="number"
                                  min="0"
                                  step="1"
                                  defaultValue={item.leadTimeDays ?? ""}
                                  className={smallInputClass}
                                />
                              </div>
                              <div>
                                <Label htmlFor={`notes-${item.id}`}>Notas</Label>
                                <Input
                                  id={`notes-${item.id}`}
                                  name="notes"
                                  defaultValue={item.notes ?? ""}
                                  className={smallInputClass}
                                />
                              </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                              <label className="flex items-center gap-2 text-xs">
                                <input type="checkbox" name="isPreferred" defaultChecked={item.isPreferred} />
                                Preferido
                              </label>
                              <label className="flex items-center gap-2 text-xs">
                                <input type="checkbox" name="checkedToday" />
                                Revisado hoy
                              </label>
                              <Button type="submit" variant="primary" size="sm">
                                Guardar
                              </Button>
                            </div>
                          </form>
                        </details>

                        <form action={removeSupplierProductAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="supplierId" value={supplier.id} />
                          <Button type="submit" variant="ghost" size="sm">
                            Quitar
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
