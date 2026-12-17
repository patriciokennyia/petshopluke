import type { Metadata } from "next";
import Link from "next/link";
import { Package, Plus, Search, Tags } from "lucide-react";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatARS } from "@/lib/money";
import { getAdminProducts } from "@/modules/catalog/server/admin-queries";
import {
  AVAILABILITY_LABEL,
  SPECIES_LABEL,
  SPECIES_OPTIONS,
  TIER_LABEL,
  type Species,
} from "@/modules/catalog/constants";

export const metadata: Metadata = { title: "Productos" };
export const dynamic = "force-dynamic";

function resolveSpecies(value?: string): Species | undefined {
  if (value && (SPECIES_OPTIONS as { value: string }[]).some((o) => o.value === value)) {
    return value as Species;
  }
  return undefined;
}

export default async function AdminProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; species?: string; active?: string }>;
}) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const species = resolveSpecies(sp.species);
  const active =
    sp.active === "active" || sp.active === "inactive" ? sp.active : ("all" as const);

  const products = await getAdminProducts({ q, species, active });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">Productos</h1>
          <p className="text-sm text-neutral-muted">{products.length} productos.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/productos/categorias" className={buttonVariants({ variant: "outline" })}>
            <Tags className="h-4 w-4" aria-hidden />
            Categorías y marcas
          </Link>
          <Link href="/admin/productos/nuevo" className={buttonVariants({ variant: "primary" })}>
            <Plus className="h-4 w-4" aria-hidden />
            Nuevo producto
          </Link>
        </div>
      </div>

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3" action="/admin/productos">
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Buscar
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Nombre del producto" />
          </div>
          <div className="min-w-36">
            <label htmlFor="species" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Especie
            </label>
            <select
              id="species"
              name="species"
              defaultValue={species ?? ""}
              className="flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25"
            >
              <option value="">Todas</option>
              {SPECIES_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-36">
            <label htmlFor="active" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Estado
            </label>
            <select
              id="active"
              name="active"
              defaultValue={active}
              className="flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25"
            >
              <option value="all">Todos</option>
              <option value="active">Activos</option>
              <option value="inactive">Inactivos</option>
            </select>
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden />
            Filtrar
          </Button>
        </form>
      </Card>

      {products.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <Package className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">No hay productos</p>
          <p className="text-sm text-neutral-muted">Creá el primero para empezar a vender.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Producto</th>
                  <th className="px-4 py-3 font-semibold">Especie</th>
                  <th className="px-4 py-3 font-semibold">Línea</th>
                  <th className="px-4 py-3 font-semibold">Precio</th>
                  <th className="px-4 py-3 font-semibold">Disp.</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-neutral-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium text-brand-espresso">{product.name}</div>
                      <div className="text-xs text-neutral-muted">
                        {[product.brandName, product.presentation].filter(Boolean).join(" · ") || "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3">{SPECIES_LABEL[product.species]}</td>
                    <td className="px-4 py-3">{product.tier ? TIER_LABEL[product.tier] : "—"}</td>
                    <td className="px-4 py-3">
                      {product.isPriceVisible ? formatARS(product.defaultPrice) : "Oculto"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="outline">{AVAILABILITY_LABEL[product.availability]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      {product.isActive ? (
                        <Badge variant="olive">Activo</Badge>
                      ) : (
                        <Badge variant="outline">Inactivo</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/productos/${product.id}`}
                          className="font-medium text-green-forest hover:underline"
                        >
                          Editar
                        </Link>
                        <DeleteProductButton id={product.id} name={product.name} />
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
