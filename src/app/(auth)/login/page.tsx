import type { Metadata } from "next";
import { BrandLogo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Ingresar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const { redirectTo } = await searchParams;

  return (
    <Card className="space-y-6 p-6 sm:p-8">
      <div className="space-y-2 text-center">
        <div className="flex justify-center">
          <BrandLogo size={48} />
        </div>
        <h1 className="pt-2 text-2xl">Acceso del equipo</h1>
        <p className="text-sm text-neutral-muted">
          Ingresá con tu cuenta o con los datos de prueba del equipo.
        </p>
      </div>

      <LoginForm redirectTo={redirectTo ?? "/admin"} />
    </Card>
  );
}
