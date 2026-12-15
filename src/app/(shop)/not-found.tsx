import Link from "next/link";
import { PawPrint } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export default function ShopNotFound() {
  return (
    <Container className="py-16">
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-4 p-10 text-center">
        <PawPrint className="h-10 w-10 text-brand-camel" aria-hidden />
        <h1 className="text-2xl">No encontramos esta página</h1>
        <p className="text-sm text-neutral-muted">
          Puede que el producto ya no esté disponible o que el enlace haya cambiado.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/catalogo" className={buttonVariants({ variant: "primary" })}>
            Ver catálogo
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Ir al inicio
          </Link>
        </div>
      </Card>
    </Container>
  );
}
