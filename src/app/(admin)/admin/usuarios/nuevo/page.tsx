import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { StaffForm } from "@/components/admin/staff-form";
import { requireAdmin } from "@/modules/staff/server/auth";
import { createStaffUserAction } from "@/modules/staff/server/admin-actions";

export const metadata: Metadata = { title: "Nuevo usuario" };
export const dynamic = "force-dynamic";

export default async function NuevoUsuarioPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await requireAdmin();
  const { error } = await searchParams;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/usuarios"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a usuarios
      </Link>
      <div>
        <h1 className="text-2xl sm:text-3xl">Nuevo usuario</h1>
        <p className="text-sm text-neutral-muted">
          Creá un acceso al panel y definí su rol. El email se confirma automáticamente.
        </p>
      </div>
      <StaffForm action={createStaffUserAction} error={error} />
    </div>
  );
}
