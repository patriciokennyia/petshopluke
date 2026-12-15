import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { env } from "@/lib/env";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  applicationName: "PetShop Luke",
  title: {
    default: "PetShop Luke — Alimentos y bienestar para perros y gatos",
    template: "%s · PetShop Luke",
  },
  description:
    "Tienda online de alimentos para perros y gatos. Opciones económicas, medias y premium con atención personalizada por WhatsApp en CABA, Vicente López y Olivos.",
  icons: {
    icon: "/brand/logo-petshop-luke.jpg",
    apple: "/brand/logo-petshop-luke.jpg",
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "PetShop Luke",
    description:
      "Alimentos para perros y gatos con atención personalizada por WhatsApp.",
    type: "website",
    locale: "es_AR",
    siteName: "PetShop Luke",
    url: "/",
    images: [
      {
        url: "/brand/logo-petshop-luke.jpg",
        width: 512,
        height: 512,
        alt: "PetShop Luke",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PetShop Luke",
    description:
      "Alimentos para perros y gatos con atención personalizada por WhatsApp.",
    images: ["/brand/logo-petshop-luke.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#2F4A3B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR" className={`${poppins.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
