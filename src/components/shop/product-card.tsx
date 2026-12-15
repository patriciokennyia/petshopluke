import Link from "next/link";
import { ImageOff } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatARS } from "@/lib/money";
import type { ProductRow } from "@/database/types";

const TIER_LABEL: Record<string, string> = {
  economy: "Económico",
  mid: "Medio",
  premium: "Premium",
};

const TIER_VARIANT: Record<string, "camel" | "olive" | "premium"> = {
  economy: "camel",
  mid: "olive",
  premium: "premium",
};

const AVAILABILITY_LABEL: Record<string, string> = {
  available: "Disponible",
  on_request: "A confirmar",
  out_of_stock: "Sin stock",
};

export function ProductCard({ product }: { product: ProductRow }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/producto/${product.slug}`}
        aria-label={`Ver detalle de ${product.name}`}
        className="relative block aspect-square bg-brand-sand/40"
      >
        {product.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-neutral-muted/60">
            <ImageOff className="h-10 w-10" aria-hidden />
          </div>
        )}
        {product.tier ? (
          <span className="absolute left-3 top-3">
            <Badge variant={TIER_VARIANT[product.tier] ?? "default"}>
              {TIER_LABEL[product.tier] ?? product.tier}
            </Badge>
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-base font-semibold leading-snug text-brand-espresso">
          <Link href={`/producto/${product.slug}`} className="hover:text-green-forest">
            {product.name}
          </Link>
        </h3>
        {product.presentation ? (
          <p className="text-xs text-neutral-muted">{product.presentation}</p>
        ) : null}

        <div className="mt-auto flex items-end justify-between pt-3">
          <span className="font-display text-lg font-bold text-brand-saddle">
            {product.is_price_visible ? formatARS(product.default_price) : "Consultar"}
          </span>
          <Badge variant="outline">
            {AVAILABILITY_LABEL[product.availability] ?? product.availability}
          </Badge>
        </div>

        <AddToCartButton
          className="mt-2 w-full"
          item={{
            productId: product.id,
            name: product.name,
            presentation: product.presentation,
            price: product.is_price_visible ? product.default_price : null,
            imageUrl: product.image_url,
          }}
        />
      </div>
    </Card>
  );
}
