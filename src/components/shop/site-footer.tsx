import Link from "next/link";
import { BrandLogo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-neutral-line bg-brand-espresso text-neutral-cream">
      <Container className="grid gap-8 py-12 sm:grid-cols-3">
        <div className="space-y-3">
          <div className="rounded-card bg-neutral-white p-3">
            <BrandLogo />
          </div>
          <p className="max-w-xs text-sm text-neutral-cream/80">
            Alimentos para perros y gatos con atención personalizada por WhatsApp.
          </p>
        </div>

        <div className="space-y-2 text-sm">
          <h4 className="font-display text-neutral-white">Tienda</h4>
          <Link className="block text-neutral-cream/80 hover:text-neutral-white" href="/catalogo">
            Catálogo
          </Link>
          <Link className="block text-neutral-cream/80 hover:text-neutral-white" href="/perros">
            Perros
          </Link>
          <Link className="block text-neutral-cream/80 hover:text-neutral-white" href="/gatos">
            Gatos
          </Link>
          <Link className="block text-neutral-cream/80 hover:text-neutral-white" href="/seguimiento">
            Seguir pedido
          </Link>
        </div>

        <div className="space-y-2 text-sm">
          <h4 className="font-display text-neutral-white">Zona de entrega</h4>
          <p className="text-neutral-cream/80">CABA</p>
          <p className="text-neutral-cream/80">Vicente López</p>
          <p className="text-neutral-cream/80">Olivos y alrededores</p>
        </div>
      </Container>
      <div className="border-t border-neutral-white/10 py-4 text-center text-xs text-neutral-cream/60">
        © {new Date().getFullYear()} PetShop Luke. Todos los derechos reservados.
      </div>
    </footer>
  );
}
