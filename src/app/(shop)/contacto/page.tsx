import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { env } from "@/lib/env";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Contacto" };

const ZONES = ["CABA", "Vicente López", "Olivos", "Alrededores"];

export default function ContactoPage() {
  const waHref = env.whatsappNumber
    ? whatsappLink(
        env.whatsappNumber,
        "Hola PetShop Luke! Quisiera hacer una consulta.",
      )
    : "https://wa.me/";

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl">Contacto</h1>
          <p className="text-sm text-neutral-muted">
            La forma más rápida de comunicarte con nosotros es por WhatsApp. Te respondemos
            con disponibilidad y precios.
          </p>
        </div>

        <a
          href={waHref}
          target={env.whatsappNumber ? "_blank" : undefined}
          rel="noopener noreferrer"
          className={buttonVariants({ size: "lg", className: "w-full sm:w-auto" })}
        >
          <MessageCircle className="h-5 w-5" aria-hidden />
          Escribir por WhatsApp
        </a>

        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-brand-espresso">
              <MapPin className="h-5 w-5" aria-hidden />
              <h2 className="text-lg">Zona de entrega</h2>
            </div>
            <ul className="mt-3 space-y-1 text-sm text-neutral-muted">
              {ZONES.map((zone) => (
                <li key={zone}>{zone}</li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 text-brand-espresso">
              <Clock className="h-5 w-5" aria-hidden />
              <h2 className="text-lg">Cómo comprar</h2>
            </div>
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-neutral-muted">
              <li>Elegí tus productos.</li>
              <li>Completá tus datos.</li>
              <li>Coordinamos la entrega por WhatsApp.</li>
            </ol>
          </Card>
        </div>
      </div>
    </Container>
  );
}
