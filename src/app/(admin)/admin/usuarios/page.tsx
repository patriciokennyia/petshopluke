import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search, UserCog } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/modules/staff/server/auth";
import { getStaffUsers } from "@/modules/staff/server/admin-queries";
import { toggleStaffUserAction } from "@/modules/staff/server/admin-actions";

export const metadata: Metadata = { title: "Usuarios" };
export const dynamic = "force-dynamic";

function formatDate(value: string | null) {
  if (!value) return "Nunca";
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(value));
}

export default async function AdminUsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; error?: string }>;
}) {
  const current = await requireAdmin();
  const sp = await searchParams;
  const q = sp.q ?? "";
  const users = await getStaffUsers(q);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl">Usuarios</h1>
          <p className="text-sm text-neutral-muted">{users.length} usuarios del panel.</p>
        </div>
        <Link href="/admin/usuarios/nuevo" className={buttonVariants({ variant: "primary" })}>
          <Plus className="h-4 w-4" aria-hidden />
          Nuevo usuario
        </Link>
      </div>

      {sp.error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {sp.error}
        </p>
      ) : null}

      <Card className="p-4">
        <form className="flex flex-wrap items-end gap-3" action="/admin/usuarios">
          <div className="min-w-56 flex-1">
            <label htmlFor="q" className="mb-1.5 block text-xs font-medium text-brand-espresso">
              Buscar
            </label>
            <Input id="q" name="q" defaultValue={q} placeholder="Nombre o email" />
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden />
            Filtrar
          </Button>
        </form>
      </Card>

      {users.length === 0 ? (
        <Card className="flex flex-col items-center gap-3 p-12 text-center">
          <UserCog className="h-10 w-10 text-brand-camel" aria-hidden />
          <p className="font-display text-lg text-brand-espresso">No hay usuarios</p>
          <p className="text-sm text-neutral-muted">Creá el primero para dar acceso al panel.</p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b border-neutral-line bg-brand-sand/30 text-left text-xs uppercase tracking-wide text-neutral-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Usuario</th>
                  <th className="px-4 py-3 font-semibold">Rol</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-4 py-3 font-semibold">Último acceso</th>
                  <th className="px-4 py-3 font-semibold">Alta</th>
                  <th className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b border-neutral-line/60 last:border-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/usuarios/${user.id}`}
                          className="font-medium text-brand-espresso hover:text-green-forest"
                        >
                          {user.full_name}
                        </Link>
                        {user.id === current.id ? <Badge variant="outline">Vos</Badge> : null}
                      </div>
                      <div className="text-xs text-neutral-muted">{user.email ?? "—"}</div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === "admin" ? "premium" : "outline"}>
                        {user.role === "admin" ? "Administrador" : "Vendedor"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {user.is_active ? (
                        <Badge variant="olive">Activo</Badge>
                      ) : (
                        <Badge variant="outline">Inactivo</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">{formatDate(user.lastSignInAt)}</td>
                    <td className="px-4 py-3">{formatDate(user.created_at)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/usuarios/${user.id}`}
                          className="font-medium text-green-forest hover:underline"
                        >
                          Editar
                        </Link>
                        {user.id === current.id ? (
                          <span className="text-xs text-neutral-muted">—</span>
                        ) : (
                          <form action={toggleStaffUserAction}>
                            <input type="hidden" name="id" value={user.id} />
                            <input type="hidden" name="next" value={user.is_active ? "false" : "true"} />
                            <Button type="submit" variant="ghost" size="sm">
                              {user.is_active ? "Desactivar" : "Activar"}
                            </Button>
                          </form>
                        )}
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
