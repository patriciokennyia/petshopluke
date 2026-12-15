"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";

export default function ShopError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-16">
      <Card className="mx-auto flex max-w-lg flex-col items-center gap-4 p-10 text-center">
        <TriangleAlert className="h-10 w-10 text-brand-camel" aria-hidden />
        <h1 className="text-2xl">Algo salió mal</h1>
        <p className="text-sm text-neutral-muted">
          No pudimos cargar esta sección. Probá de nuevo en unos segundos.
        </p>
        <Button type="button" variant="primary" onClick={() => reset()}>
          Reintentar
        </Button>
      </Card>
    </Container>
  );
}
