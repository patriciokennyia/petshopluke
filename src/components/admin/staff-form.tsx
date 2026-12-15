import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Database } from "@/database/types";

type UserRole = Database["public"]["Enums"]["user_role"];

type StaffFormUser = {
  id: string;
  full_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
};

const selectClass =
  "flex h-11 w-full rounded-xl border border-neutral-line bg-neutral-white px-3.5 text-sm text-neutral-ink focus-visible:border-green-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-forest/25";

export function StaffForm({
  action,
  user,
  email,
  error,
  isSelf,
}: {
  action: (formData: FormData) => void | Promise<void>;
  user?: StaffFormUser;
  email?: string | null;
  error?: string;
  isSelf?: boolean;
}) {
  return (
    <form action={action} className="space-y-6">
      {user ? <input type="hidden" name="id" value={user.id} /> : null}

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <Card className="space-y-4 p-5">
        <div>
          <h2 className="text-lg">Datos del usuario</h2>
          {isSelf ? (
            <p className="text-sm text-neutral-muted">
              Es tu propio usuario: no podés quitarte el rol de administrador ni desactivarlo.
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="fullName">Nombre completo</Label>
            <Input id="fullName" name="fullName" defaultValue={user?.full_name} required />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            {user ? (
              <Input id="email" value={email ?? "—"} readOnly disabled />
            ) : (
              <Input id="email" name="email" type="email" required autoComplete="off" />
            )}
          </div>

          <div>
            <Label htmlFor="phone">Teléfono (opcional)</Label>
            <Input id="phone" name="phone" defaultValue={user?.phone ?? ""} />
          </div>

          <div>
            <Label htmlFor="role">Rol</Label>
            <select id="role" name="role" defaultValue={user?.role ?? "seller"} className={selectClass}>
              <option value="seller">Vendedor</option>
              <option value="admin">Administrador</option>
            </select>
          </div>

          <div>
            <Label htmlFor="password">
              {user ? "Nueva contraseña (opcional)" : "Contraseña"}
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              minLength={8}
              required={!user}
              autoComplete="new-password"
              placeholder={user ? "Dejar vacío para no cambiar" : "Mínimo 8 caracteres"}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={user?.is_active ?? true} />
          Usuario activo (puede iniciar sesión)
        </label>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="lg">
          {user ? "Guardar cambios" : "Crear usuario"}
        </Button>
        <Link href="/admin/usuarios">
          <Button type="button" variant="ghost">
            Cancelar
          </Button>
        </Link>
      </div>
    </form>
  );
}
