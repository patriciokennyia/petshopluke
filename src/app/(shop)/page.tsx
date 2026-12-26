import Link from "next/link";
import { MessageCircle, PackageCheck, PawPrint, Truck } from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { ProductCard } from "@/components/shop/product-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { env } from "@/lib/env";
import { whatsappLink } from "@/lib/whatsapp";
import { getFeaturedProducts } from "@/modules/catalog/server/queries";

export const dynamic = "force-dynamic";

const VALUE_PROPS = [
  {
    icon: PawPrint,
    title: "Para perros y gatos",
    description: "Opciones económicas, medias y premium pensadas para cada etapa.",
  },
  {
    icon: MessageCircle,
    title: "Atención por WhatsApp",
    description: "Confirmamos disponibilidad y precio de forma personalizada.",
  },
  {
    icon: Truck,
    title: "Entrega en tu zona",
    description: "CABA, Vicente López, Olivos y alrededores.",
  },
];

export default async function HomePage() {
  const featured = await getFeaturedProducts(4);
  const waHref = env.whatsappNumber
    ? whatsappLink(env.whatsappNumber, "Hola PetShop Luke! Quisiera consultar por un producto.")
    : "/contacto";

  return (
    <>
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-6 py-8 sm:gap-10 sm:py-14 md:grid-cols-2 md:py-20">
          <div className="space-y-5 sm:space-y-6">
            <Badge variant="olive">Bienestar para perros y gatos</Badge>
            <h1 className="text-3xl font-bold leading-[1.1] sm:text-5xl">
              Alimento y cuidado para tu mascota, con atención de verdad.
            </h1>
            <p className="max-w-md text-base text-neutral-muted">
              Elegí la opción ideal para tu perro o gato. Te confirmamos disponibilidad y
              precio por WhatsApp, de forma simple y cercana.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/catalogo" className={buttonVariants({ size: "lg" })}>
                Ver catálogo
              </Link>
              <a
                href={waHref}
                target={env.whatsappNumber ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Consultar por WhatsApp
              </a>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[200px] sm:max-w-sm">
            <div className="absolute inset-6 rounded-full bg-brand-camel/30 blur-2xl" />
            <div className="relative overflow-hidden rounded-full border-4 border-neutral-white bg-neutral-white shadow-soft">
              <LogoMark size={420} priority className="h-auto w-full" />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-8 sm:py-14">
        <Container className="space-y-6 sm:space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl">Destacados</h2>
              <p className="mt-1 text-sm text-neutral-muted">
                Una selección para empezar a cuidar a tu mascota.
              </p>
            </div>
            <Link href="/catalogo" className="text-sm font-semibold text-green-forest hover:underline">
              Ver todo el catálogo
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center gap-3 p-10 text-center">
              <PackageCheck className="h-10 w-10 text-brand-camel" aria-hidden />
              <p className="font-display text-lg text-brand-espresso">
                El catálogo se está preparando
              </p>
              <p className="max-w-md text-sm text-neutral-muted">
                Estamos cargando los productos. Mientras tanto, escribinos por WhatsApp y
                te asesoramos.
              </p>
              <a
                href={waHref}
                target={env.whatsappNumber ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={buttonVariants({ size: "md" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Escribir por WhatsApp
              </a>
            </Card>
          )}
        </Container>
      </section>

      <section className="border-y border-neutral-line bg-neutral-white/60">
        <Container className="grid gap-4 py-10 sm:grid-cols-3">
          {VALUE_PROPS.map((prop) => (
            <div key={prop.title} className="flex items-start gap-3">
              <span className="rounded-full bg-green-sage/40 p-2.5 text-green-forest">
                <prop.icon className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <h3 className="font-display text-sm font-semibold">{prop.title}</h3>
                <p className="mt-1 text-sm text-neutral-muted">{prop.description}</p>
              </div>
            </div>
          ))}
        </Container>
      </section>

      <section className="pb-8">
        <Container>
          <div className="rounded-card bg-green-forest px-6 py-10 text-center text-neutral-white sm:px-12">
            <h2 className="text-3xl text-neutral-white">Hacé tu pedido en minutos</h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-neutral-white/80">
              Elegí tus productos, completá tus datos y coordinamos la entrega por WhatsApp.
            </p>
            <Link
              href="/catalogo"
              className={buttonVariants({ variant: "secondary", size: "lg", className: "mt-6" })}
            >
              Empezar ahora
            </Link>
          </div>
        </Container>
      </section>
    </>
  );
}
