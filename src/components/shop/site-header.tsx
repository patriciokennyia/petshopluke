import Link from "next/link";
import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/brand/logo";
import { CartButton } from "@/components/shop/cart-button";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/perros", label: "Perros" },
  { href: "/gatos", label: "Gatos" },
  { href: "/contacto", label: "Contacto" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-line/80 bg-neutral-white/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <BrandLogo />
        <nav className="flex items-center gap-1 overflow-x-auto sm:gap-2" aria-label="Principal">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="whitespace-nowrap rounded-pill px-3 py-2 text-sm font-medium text-neutral-muted transition-colors hover:bg-brand-sand/40 hover:text-brand-espresso"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            aria-label="Acceso admin"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Lock className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Admin</span>
          </Link>
          <CartButton />
        </div>
      </Container>
    </header>
  );
}
