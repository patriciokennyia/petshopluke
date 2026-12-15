import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getTaxonomy } from "@/modules/catalog/server/admin-queries";
import {
  createBrandAction,
  createCategoryAction,
  toggleBrandAction,
  toggleCategoryAction,
} from "@/modules/catalog/server/admin-actions";
import { SPECIES_LABEL, SPECIES_OPTIONS } from "@/modules/catalog/constants";

export const metadata: Metadata = { title: "Categorías y marcas" };
export const dynamic = "force-dynamic";

const selectClass =
  "flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

export default async function CategoriasPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { categories, brands } = await getTaxonomy();

  return (
    <div className="space-y-6">
      <Link
        href="/admin/productos"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a productos
      </Link>

      <div>
        <h1 className="text-2xl sm:text-3xl">Categorías y marcas</h1>
        <p className="text-sm text-neutral-muted">
          Organizá el catálogo. Las inactivas no se muestran en la tienda.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="text-lg">Categorías</h2>

          <form action={createCategoryAction} className="space-y-3 rounded-xl border border-neutral-line p-3">
            <div>
              <Label htmlFor="cat-name">Nueva categoría</Label>
              <Input id="cat-name" name="name" placeholder="Ej: Alimento seco" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="cat-species">Especie</Label>
                <select id="cat-species" name="species" defaultValue="general" className={selectClass}>
                  {SPECIES_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="cat-desc">Descripción</Label>
                <Input id="cat-desc" name="description" placeholder="Opcional" />
              </div>
            </div>
            <Button type="submit" variant="secondary" size="sm" className="w-full">
              Crear categoría
            </Button>
          </form>

          {categories.length === 0 ? (
            <p className="text-sm text-neutral-muted">Sin categorías todavía.</p>
          ) : (
            <ul className="divide-y divide-neutral-line/60">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center justify-between gap-3 py-2">
                  <div>
                    <p className="font-medium text-brand-espresso">{category.name}</p>
                    <p className="text-xs text-neutral-muted">{SPECIES_LABEL[category.species]}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {category.is_active ? (
                      <Badge variant="olive">Activa</Badge>
                    ) : (
                      <Badge variant="outline">Inactiva</Badge>
                    )}
                    <form action={toggleCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <input type="hidden" name="next" value={String(!category.is_active)} />
                      <Button type="submit" variant="ghost" size="sm">
                        {category.is_active ? "Desactivar" : "Activar"}
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-4 p-5">
          <h2 className="text-lg">Marcas</h2>

          <form action={createBrandAction} className="space-y-3 rounded-xl border border-neutral-line p-3">
            <div>
              <Label htmlFor="brand-name">Nueva marca</Label>
              <Input id="brand-name" name="name" placeholder="Ej: Royal Canin" required />
            </div>
            <div>
              <Label htmlFor="brand-desc">Descripción</Label>
              <Textarea id="brand-desc" name="description" rows={2} placeholder="Opcional" />
            </div>
            <Button type="submit" variant="secondary" size="sm" className="w-full">
              Crear marca
            </Button>
          </form>

          {brands.length === 0 ? (
            <p className="text-sm text-neutral-muted">Sin marcas todavía.</p>
          ) : (
            <ul className="divide-y divide-neutral-line/60">
              {brands.map((brand) => (
                <li key={brand.id} className="flex items-center justify-between gap-3 py-2">
                  <p className="font-medium text-brand-espresso">{brand.name}</p>
                  <div className="flex items-center gap-2">
                    {brand.is_active ? (
                      <Badge variant="olive">Activa</Badge>
                    ) : (
                      <Badge variant="outline">Inactiva</Badge>
                    )}
                    <form action={toggleBrandAction}>
                      <input type="hidden" name="id" value={brand.id} />
                      <input type="hidden" name="next" value={String(!brand.is_active)} />
                      <Button type="submit" variant="ghost" size="sm">
                        {brand.is_active ? "Desactivar" : "Activar"}
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
