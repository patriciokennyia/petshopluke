import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { getCatalogOptions } from "@/modules/catalog/server/admin-queries";
import { createProductAction } from "@/modules/catalog/server/admin-actions";

export const metadata: Metadata = { title: "Nuevo producto" };
export const dynamic = "force-dynamic";

export default async function NuevoProductoPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const { categories, brands } = await getCatalogOptions();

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
        <h1 className="text-2xl sm:text-3xl">Nuevo producto</h1>
        <p className="text-sm text-neutral-muted">Cargá los datos del producto.</p>
      </div>
      <ProductForm
        action={createProductAction}
        categories={categories}
        brands={brands}
        error={error}
      />
    </div>
  );
}
