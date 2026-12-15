import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search, Truck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getSuppliers } from "@/modules/suppliers/server/queries";
import { toggleSupplierAction } from "@/modules/suppliers/server/admin-actions";

export const metadata: Metadata = { title: "Proveedores" };
export const dynamic = "force-dynamic";

export default async function AdminProveedoresPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const suppliers = await getSuppliers(q);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">Proveedores</h1>
          <p className="text-sm text-neutral-muted">{suppliers.length} proveedores.</p>
        </div>
        <Link href="/admin/proveedores/nuevo" className={buttonVariants({ variant: "primary" })}>
          <Plus className="h-4 w-4" aria-hidden />
          Nuevo proveedor
        </Link>
      </div>

      {sp.error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {sp.error}
        </p>
      ) : null}

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3" action="/admin/proveedores">
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Buscar
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Nombre, contacto o email" />
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden />
            Filtrar
          </Button>
        </form>
      </Card>

      {suppliers.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Truck className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">No hay proveedores</p>
          <p className="text-sm text-neutral-muted">Cargá el primero para registrar costos y disponibilidad.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Proveedor</th>
                  <th className="px-4 py-3 font-semibold">Contacto</th>
                  <th className="px-4 py-3 font-semibold">Productos</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((supplier) => (
                  <tr key={supplier.id} className="border-b border-neutral-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/proveedores/${supplier.id}`}
                        className="font-medium text-brand-espresso hover:text-green-forest"
                      >
                        {supplier.name}
                      </Link>
                      <div className="text-xs text-neutral-muted">{supplier.contact_name ?? "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div>{supplier.phone ?? supplier.whatsapp ?? "—"}</div>
                      <div className="text-xs text-neutral-muted">{supplier.email ?? ""}</div>
                    </td>
                    <td className="px-4 py-3">{supplier.productCount}</td>
                    <td className="px-4 py-3">
                      {supplier.is_active ? (
                        <Badge variant="olive">Activo</Badge>
                      ) : (
                        <Badge variant="outline">Inactivo</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/proveedores/${supplier.id}`}
                          className="font-medium text-green-forest hover:underline"
                        >
                          Editar
                        </Link>
                        <form action={toggleSupplierAction}>
                          <input type="hidden" name="id" value={supplier.id} />
                          <input type="hidden" name="next" value={supplier.is_active ? "false" : "true"} />
                          <Button type="submit" variant="ghost" size="sm">
                            {supplier.is_active ? "Desactivar" : "Activar"}
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
