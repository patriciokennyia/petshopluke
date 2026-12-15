import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { getCatalogOptions, getProductById } from "@/modules/catalog/server/admin-queries";
import { updateProductAction } from "@/modules/catalog/server/admin-actions";

export const metadata: Metadata = { title: "Editar producto" };
export const dynamic = "force-dynamic";

export default async function EditarProductoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const [product, options] = await Promise.all([getProductById(id), getCatalogOptions()]);
  if (!product) notFound();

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
        <h1 className="text-2xl sm:text-3xl">Editar producto</h1>
        <p className="text-sm text-neutral-muted">{product.name}</p>
      </div>
      <ProductForm
        action={updateProductAction}
        product={product}
        categories={options.categories}
        brands={options.brands}
        error={error}
      />
    </div>
  );
}
