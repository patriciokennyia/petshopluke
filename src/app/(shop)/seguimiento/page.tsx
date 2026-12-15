import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { TrackForm } from "./track-form";

export const metadata: Metadata = { title: "Seguir pedido" };

export default function SeguimientoPage() {
  return (
    <Container className="py-12">
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl sm:text-4xl">Seguir pedido</h1>
        <p className="max-w-xl text-sm text-neutral-muted">
          Consultá el estado de tu pedido con el número que te dimos y el teléfono que usaste.
        </p>
      </div>
      <TrackForm />
    </Container>
  );
}
