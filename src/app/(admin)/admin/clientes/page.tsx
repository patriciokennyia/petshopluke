import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getCustomers } from "@/modules/customers/server/queries";

export const metadata: Metadata = { title: "Clientes" };
export const dynamic = "force-dynamic";

const dateFormatter = new Intl.DateTimeFormat("es-AR", { dateStyle: "short" });

function formatDate(value: string | null): string {
  return value ? dateFormatter.format(new Date(value)) : "—";
}

export default async function AdminClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;

  const result = await getCustomers({ q, page });

  const pageLink = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("page", String(target));
    return `/admin/clientes?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl">Clientes</h1>
        <p className="text-sm text-neutral-muted">
          {result.total} {result.total === 1 ? "cliente" : "clientes"} en total.
        </p>
      </div>

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3" action="/admin/clientes">
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Buscar
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Nombre, teléfono o email" />
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden />
            Filtrar
          </Button>
        </form>
      </Card>

      {result.items.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Users className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">No hay clientes</p>
          <p className="text-sm text-neutral-muted">
            {q
              ? "No encontramos coincidencias con esa búsqueda."
              : "Los clientes se crean automáticamente cuando hacen un pedido."}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cliente</th>
                  <th className="px-4 py-3 font-semibold">Teléfono</th>
                  <th className="px-4 py-3 font-semibold">Pedidos</th>
                  <th className="px-4 py-3 font-semibold">Último pedido</th>
                  <th className="px-4 py-3 font-semibold">Alta</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {result.items.map((customer) => (
                  <tr key={customer.id} className="border-b border-neutral-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium text-brand-espresso">{customer.fullName}</div>
                      {customer.email ? (
                        <div className="text-xs text-neutral-muted">{customer.email}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">{customer.phoneRaw ?? customer.phoneNormalized}</td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{customer.ordersCount}</Badge>
                    </td>
                    <td className="px-4 py-3 text-neutral-muted">
                      {formatDate(customer.lastOrderAt)}
                    </td>
                    <td className="px-4 py-3 text-neutral-muted">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/clientes/${customer.id}`}
                        className="font-medium text-green-forest hover:underline"
                      >
                        Ver
                      </Link>
                    </td>
                  </tr>
                ))}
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
