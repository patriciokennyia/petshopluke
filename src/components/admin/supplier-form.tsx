import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Database } from "@/database/types";

type SupplierRow = Database["public"]["Tables"]["suppliers"]["Row"];

export function SupplierForm({
  action,
  supplier,
  error,
}: {
  action: (formData: FormData) => void | Promise<void>;
  supplier?: SupplierRow;
  error?: string;
}) {
  return (
    <form action={action} className="space-y-6">
      {supplier ? <input type="hidden" name="id" value={supplier.id} /> : null}

      {error ? (
        <p className="rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <Card className="space-y-4 p-5">
        <h2 className="text-lg">Datos del proveedor</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="name">Nombre</Label>
            <Input id="name" name="name" defaultValue={supplier?.name} required />
          </div>

          <div>
            <Label htmlFor="contactName">Contacto</Label>
            <Input id="contactName" name="contactName" defaultValue={supplier?.contact_name ?? ""} />
          </div>

          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={supplier?.email ?? ""} />
          </div>

          <div>
            <Label htmlFor="phone">Teléfono</Label>
            <Input id="phone" name="phone" defaultValue={supplier?.phone ?? ""} />
          </div>

          <div>
            <Label htmlFor="whatsapp">WhatsApp</Label>
            <Input id="whatsapp" name="whatsapp" defaultValue={supplier?.whatsapp ?? ""} />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="address">Dirección</Label>
            <Input id="address" name="address" defaultValue={supplier?.address ?? ""} />
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="notes">Notas</Label>
            <Textarea id="notes" name="notes" rows={3} defaultValue={supplier?.notes ?? ""} />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={supplier?.is_active ?? true} />
          Proveedor activo
        </label>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" size="lg">
          {supplier ? "Guardar cambios" : "Crear proveedor"}
        </Button>
        <Link href="/admin/proveedores">
          <Button type="button" variant="ghost">
            Cancelar
          </Button>
        </Link>
      </div>
    </form>
  );
}
