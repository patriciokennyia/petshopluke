import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Carrito" };

export default function CarritoPage() {
  return (
    <Container className="py-12">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl">Tu carrito</h1>
        <p className="max-w-xl text-sm text-neutral-muted">
          Revisá los productos y completá tus datos. Después confirmamos todo por WhatsApp.
        </p>
      </div>
      <CartView />
    </Container>
  );
}
