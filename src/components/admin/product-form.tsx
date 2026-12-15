import Link from "next/link";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AVAILABILITY_OPTIONS,
  SPECIES_OPTIONS,
  TIER_OPTIONS,
} from "@/modules/catalog/constants";
import type { Database } from "@/database/types";

type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type Option = { id: string; name: string; is_active: boolean };

const selectClass =
  "flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

export function ProductForm({
  action,
  product,
  categories,
  brands,
  error,
}: {
  action: (formData: FormData) => void | Promise<void>;
  product?: ProductRow;
  categories: Option[];
  brands: Option[];
  error?: string;
}) {
  return (
    <form action={action} className="space-y-6">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <Card className="space-y-4 p-5">
        <h2 className="text-lg">Datos principales</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" name="name" defaultValue={product?.name} required />
          </div>

          <div>
            <Label htmlFor="slug">Slug (opcional)</Label>
            <Input id="slug" name="slug" defaultValue={product?.slug} placeholder="se-genera-automatico" />
          </div>

          <div>
            <Label htmlFor="sku">SKU (opcional)</Label>
            <Input id="sku" name="sku" defaultValue={product?.sku ?? ""} />
          </div>

          <div>
            <Label htmlFor="species">Especie</Label>
            <select id="species" name="species" defaultValue={product?.species ?? "dog"} className={selectClass}>
              {SPECIES_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="tier">Línea</Label>
            <select id="tier" name="tier" defaultValue={product?.tier ?? ""} className={selectClass}>
              <option value="">Sin definir</option>
              {TIER_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="availability">Disponibilidad</Label>
            <select
              id="availability"
              name="availability"
              defaultValue={product?.availability ?? "on_request"}
              className={selectClass}
            >
              {AVAILABILITY_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="presentation">Presentación</Label>
            <Input
              id="presentation"
              name="presentation"
              defaultValue={product?.presentation ?? ""}
              placeholder="Ej: 10 kg"
            />
          </div>

          <div>
            <Label htmlFor="categoryId">Categoría</Label>
            <select
              id="categoryId"
              name="categoryId"
              defaultValue={product?.category_id ?? ""}
              className={selectClass}
            >
              <option value="">Sin categoría</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.is_active ? "" : " (inactiva)"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="brandId">Marca</Label>
            <select id="brandId" name="brandId" defaultValue={product?.brand_id ?? ""} className={selectClass}>
              <option value="">Sin marca</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                  {b.is_active ? "" : " (inactiva)"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Label htmlFor="shortDescription">Descripción corta</Label>
          <Input id="shortDescription" name="shortDescription" defaultValue={product?.short_description ?? ""} />
        </div>

        <div>
          <Label htmlFor="description">Descripción</Label>
          <Textarea id="description" name="description" rows={4} defaultValue={product?.description ?? ""} />
        </div>

        <ImageUploader name="imageUrl" defaultValue={product?.image_url} />
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="text-lg">Precio y estado</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="defaultPrice">Precio de venta</Label>
            <Input
              id="defaultPrice"
              name="defaultPrice"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              defaultValue={product?.default_price ?? ""}
            />
          </div>
          <div>
            <Label htmlFor="defaultCost">Costo (interno)</Label>
            <Input
              id="defaultCost"
              name="defaultCost"
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              defaultValue={product?.default_cost ?? ""}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="priceNote">Nota de precio</Label>
            <Input
              id="priceNote"
              name="priceNote"
              defaultValue={product?.price_note ?? ""}
              placeholder="Ej: Precio sujeto a variación"
            />
          </div>
          <div>
            <Label htmlFor="sortOrder">Orden</Label>
            <Input
              id="sortOrder"
              name="sortOrder"
              type="number"
              step="1"
              defaultValue={product?.sort_order ?? 0}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isPriceVisible" defaultChecked={product?.is_price_visible ?? false} />
            Mostrar precio en el catálogo
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isActive" defaultChecked={product?.is_active ?? true} />
            Producto activo
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="isFeatured" defaultChecked={product?.is_featured ?? false} />
            Destacar en la home
          </label>
        </div>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="lg">
          {product ? "Guardar cambios" : "Crear producto"}
        </Button>
        <Link href="/admin/productos">
          <Button type="button" variant="ghost">
            Cancelar
          </Button>
        </Link>
      </div>
    </form>
  );
}
