import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SupplierForm } from "@/components/admin/supplier-form";
import { createSupplierAction } from "@/modules/suppliers/server/admin-actions";

export const metadata: Metadata = { title: "Nuevo proveedor" };
export const dynamic = "force-dynamic";

export default async function NuevoProveedorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/proveedores"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a proveedores
      </Link>
      <div>
        <h1 className="text-2xl sm:text-3xl">Nuevo proveedor</h1>
        <p className="text-sm text-neutral-muted">Cargá los datos de contacto y logística.</p>
      </div>
      <SupplierForm action={createSupplierAction} error={error} />
    </div>
  );
}
