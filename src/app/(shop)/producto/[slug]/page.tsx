import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ImageOff, MessageCircle, Truck } from "lucide-react";
import { AddToCartButton } from "@/components/shop/add-to-cart-button";
import { ProductCard } from "@/components/shop/product-card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { env } from "@/lib/env";
import { formatARS } from "@/lib/money";
import { whatsappLink } from "@/lib/whatsapp";
import {
  AVAILABILITY_LABEL,
  SPECIES_LABEL,
  TIER_LABEL,
} from "@/modules/catalog/constants";
import {
  getProductBySlug,
  getRelatedProducts,
} from "@/modules/catalog/server/queries";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

const AVAILABILITY_SCHEMA: Record<string, string> = {
  available: "https://schema.org/InStock",
  on_request: "https://schema.org/PreOrder",
  out_of_stock: "https://schema.org/OutOfStock",
};

function absoluteUrl(path: string): string {
  try {
    return new URL(path, env.siteUrl).toString();
  } catch {
    return path;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductBySlug(slug);
  if (!detail) return { title: "Producto no encontrado" };

  const { product } = detail;
  const title = product.meta_title ?? product.name;
  const description =
    product.meta_description ??
    product.short_description ??
    `Encontrá ${product.name} en PetShop Luke. Consultá disponibilidad y coordiná la entrega por WhatsApp.`;

  return {
    title,
    description,
    alternates: { canonical: `/producto/${product.slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/producto/${product.slug}`,
      images: product.image_url
        ? [{ url: product.image_url, alt: product.name }]
        : undefined,
    },
  };
}

export default async function ProductoPage({ params }: { params: Params }) {
  const { slug } = await params;
  const detail = await getProductBySlug(slug);
  if (!detail) notFound();

  const { product, category, brand } = detail;
  const related = await getRelatedProducts(product, 3);

  const priceLabel =
    product.is_price_visible && product.default_price != null
      ? formatARS(product.default_price)
      : "Consultar";

  const consultText = `Hola PetShop Luke! Quisiera consultar por ${product.name}${
    product.presentation ? ` (${product.presentation})` : ""
  }.`;
  const consultHref = env.whatsappNumber
    ? whatsappLink(env.whatsappNumber, consultText)
    : "/contacto";

  const availabilityVariant =
    product.availability === "available"
      ? "olive"
      : product.availability === "out_of_stock"
        ? "outline"
        : "camel";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.description ??
      product.short_description ??
      `Alimento para ${SPECIES_LABEL[product.species].toLowerCase()} PetShop Luke.`,
    sku: product.sku ?? undefined,
    image: product.image_url ? [absoluteUrl(product.image_url)] : undefined,
    brand: brand ? { "@type": "Brand", name: brand.name } : undefined,
    category: category?.name,
    offers:
      product.is_price_visible && product.default_price != null
        ? {
            "@type": "Offer",
            price: product.default_price,
            priceCurrency: product.currency || "ARS",
            availability:
              AVAILABILITY_SCHEMA[product.availability] ?? "https://schema.org/InStock",
            url: absoluteUrl(`/producto/${product.slug}`),
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Container className="py-10">
        <nav aria-label="Ruta de navegación" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-neutral-muted">
          <Link href="/" className="hover:text-brand-espresso">
            Inicio
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <Link href="/catalogo" className="hover:text-brand-espresso">
            Catálogo
          </Link>
          {category ? (
            <>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden />
              <Link
                href={`/catalogo?category=${category.slug}`}
                className="hover:text-brand-espresso"
              >
                {category.name}
              </Link>
            </>
          ) : null}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden />
          <span className="text-brand-espresso" aria-current="page">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            <Card className="overflow-hidden">
              <div className="relative aspect-square bg-brand-sand/40">
                {product.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-neutral-muted/60">
                    <ImageOff className="h-14 w-14" aria-hidden />
                  </div>
                )}
              </div>
            </Card>

            {product.gallery && product.gallery.length > 0 ? (
              <div className="grid grid-cols-4 gap-3">
                {product.gallery.map((src) => (
                  <div
                    key={src}
                    className="aspect-square overflow-hidden rounded-xl border border-neutral-line bg-brand-sand/40"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">{SPECIES_LABEL[product.species]}</Badge>
              {product.tier ? (
                <Badge variant="default">{TIER_LABEL[product.tier]}</Badge>
              ) : null}
              <Badge variant={availabilityVariant}>
                {AVAILABILITY_LABEL[product.availability]}
              </Badge>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{product.name}</h1>
              <p className="text-sm text-neutral-muted">
                {[brand?.name, category?.name, product.presentation]
                  .filter(Boolean)
                  .join(" · ") || "PetShop Luke"}
              </p>
            </div>

            <div className="rounded-card bg-brand-sand/40 p-5">
              <p className="font-display text-3xl font-bold text-brand-saddle">{priceLabel}</p>
              {product.price_note ? (
                <p className="mt-1 text-xs text-neutral-muted">{product.price_note}</p>
              ) : null}
              {!product.is_price_visible ? (
                <p className="mt-1 text-xs text-neutral-muted">
                  El precio se confirma por WhatsApp según disponibilidad.
                </p>
              ) : null}
            </div>

            {product.short_description ? (
              <p className="text-base text-neutral-body">{product.short_description}</p>
            ) : null}

            <div className="flex flex-col gap-3 sm:flex-row">
              <AddToCartButton
                size="lg"
                label="Agregar al carrito"
                className="sm:flex-1"
                item={{
                  productId: product.id,
                  name: product.name,
                  presentation: product.presentation,
                  price: product.is_price_visible ? product.default_price : null,
                  imageUrl: product.image_url,
                }}
              />
              <a
                href={consultHref}
                target={env.whatsappNumber ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Consultar
              </a>
            </div>

            <div className="flex items-start gap-3 rounded-card border border-neutral-line p-4 text-sm">
              <Truck className="mt-0.5 h-5 w-5 shrink-0 text-green-forest" aria-hidden />
              <div>
                <p className="font-medium text-brand-espresso">Entrega coordinada</p>
                <p className="text-neutral-muted">
                  CABA, Vicente López y Olivos. Confirmamos disponibilidad y horario por
                  WhatsApp.
                </p>
              </div>
            </div>

            {product.description ? (
              <div className="space-y-2 border-t border-neutral-line pt-5">
                <h2 className="text-lg">Descripción</h2>
                <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-body">
                  {product.description}
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-14 space-y-6">
            <h2 className="text-2xl">También te puede interesar</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        ) : null}
      </Container>
    </>
  );
}
