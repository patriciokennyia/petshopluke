import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StaffForm } from "@/components/admin/staff-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/modules/staff/server/auth";
import { getStaffUserById } from "@/modules/staff/server/admin-queries";
import { updateStaffUserAction } from "@/modules/staff/server/admin-actions";

export const metadata: Metadata = { title: "Editar usuario" };
export const dynamic = "force-dynamic";

function formatDate(value: string | null) {
  if (!value) return "Nunca";
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(value),
  );
}

export default async function EditarUsuarioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string; ok?: string }>;
}) {
  const current = await requireAdmin();
  const { id } = await params;
  const { error, ok } = await searchParams;

  const user = await getStaffUserById(id);
  if (!user) notFound();

  const isSelf = user.id === current.id;

  return (
    <div className="space-y-6">
      <Link
        href="/admin/usuarios"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-muted hover:text-brand-espresso"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Volver a usuarios
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">{user.full_name}</h1>
          <p className="text-sm text-neutral-muted">{user.email ?? "Sin email"}</p>
        </div>
        <div className="flex items-center gap-2">
          {isSelf ? <Badge variant="outline">Vos</Badge> : null}
          <Badge variant={user.role === "admin" ? "premium" : "outline"}>
            {user.role === "admin" ? "Administrador" : "Vendedor"}
          </Badge>
          {user.is_active ? <Badge variant="olive">Activo</Badge> : <Badge variant="outline">Inactivo</Badge>}
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}
      {ok ? (
        <p className="rounded-lg bg-green-forest/10 px-3 py-2 text-sm text-green-forest" role="status">
          Cambios guardados.
        </p>
      ) : null}

      <Card className="grid gap-3 p-5 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-neutral-muted">Alta</p>
          <p>{formatDate(user.created_at)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-neutral-muted">Última actualización</p>
          <p>{formatDate(user.updated_at)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-neutral-muted">Último acceso</p>
          <p>{formatDate(user.lastSignInAt)}</p>
        </div>
      </Card>

      <StaffForm action={updateStaffUserAction} user={user} email={user.email} isSelf={isSelf} />
    </div>
  );
}
