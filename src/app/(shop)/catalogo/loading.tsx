import { Container } from "@/components/ui/container";

export default function CatalogoLoading() {
  return (
    <Container className="py-12" aria-busy="true" aria-label="Cargando catálogo">
      <div className="mb-8 space-y-3">
        <div className="h-9 w-64 animate-pulse rounded-xl bg-brand-sand/60" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-lg bg-brand-sand/40" />
      </div>
      <div className="mb-8 h-40 animate-pulse rounded-card bg-brand-sand/40" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-card border border-neutral-line">
            <div className="aspect-square animate-pulse bg-brand-sand/50" />
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded bg-brand-sand/60" />
              <div className="h-3 w-1/3 animate-pulse rounded bg-brand-sand/40" />
              <div className="h-9 w-full animate-pulse rounded-pill bg-brand-sand/50" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
