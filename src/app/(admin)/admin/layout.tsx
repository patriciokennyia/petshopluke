import Link from "next/link";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  Truck,
  UserCog,
  Users,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { requireStaff } from "@/modules/staff/server/auth";
import { signOutAction } from "@/modules/staff/server/actions";

const NAV = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard, available: true },
  { href: "/admin/pedidos", label: "Pedidos", Icon: ClipboardList, available: true },
  { href: "/admin/clientes", label: "Clientes", Icon: Users, available: true },
  { href: "/admin/productos", label: "Productos", Icon: Package, available: true },
  { href: "/admin/proveedores", label: "Proveedores", Icon: Truck, available: true },
  { href: "/admin/usuarios", label: "Usuarios", Icon: UserCog, available: true, adminOnly: true },
  { href: "/admin/configuracion", label: "Configuración", Icon: Settings, available: false },
] as const;

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const staff = await requireStaff();

  return (
    <div className="flex min-h-screen bg-neutral-cream">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-line bg-neutral-white p-4 lg:flex">
        <div className="px-2 py-2">
          <BrandLogo />
        </div>

        <nav className="mt-6 flex-1 space-y-1" aria-label="Panel">
          {NAV.map((item) => {
            const enabled = item.available && (!("adminOnly" in item) || staff.role === "admin");
            const { href, label, Icon } = item;

            return enabled ? (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-brand-espresso transition-colors hover:bg-brand-sand/50"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
              </Link>
            ) : (
              <span
                key={href}
                aria-disabled
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-neutral-muted/60"
              >
                <Icon className="h-4 w-4" aria-hidden />
                {label}
                <Badge variant="outline" className="ml-auto">
                  {"adminOnly" in item ? "Admin" : "Pronto"}
                </Badge>
              </span>
            );
          })}
        </nav>

        <div className="mt-4 rounded-card bg-brand-sand/40 p-3 text-xs">
          <p className="font-semibold text-brand-espresso">{staff.full_name}</p>
          <p className="capitalize text-neutral-muted">{staff.role}</p>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-neutral-line bg-neutral-white px-4 lg:px-6">
          <div className="lg:hidden">
            <BrandLogo size={32} />
          </div>
          <div className="hidden text-sm text-neutral-muted lg:block">Panel de gestión</div>

          <div className="flex items-center gap-3">
            <Badge variant="olive" className="hidden capitalize sm:inline-flex">
              {staff.role}
            </Badge>
            <form action={signOutAction}>
              <button type="submit" className={buttonVariants({ variant: "outline", size: "sm" })}>
                <LogOut className="h-4 w-4" aria-hidden />
                Salir
              </button>
            </form>
          </div>
        </header>

        <div className="flex-1 p-4 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
