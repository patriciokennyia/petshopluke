import type { Database } from "@/database/types";

export type Species = Database["public"]["Enums"]["species"];
export type ProductTier = Database["public"]["Enums"]["product_tier"];
export type AvailabilityStatus = Database["public"]["Enums"]["availability_status"];

export const SPECIES_OPTIONS: { value: Species; label: string }[] = [
  { value: "dog", label: "Perro" },
  { value: "cat", label: "Gato" },
  { value: "general", label: "General" },
];

export const TIER_OPTIONS: { value: ProductTier; label: string }[] = [
  { value: "economy", label: "Económico" },
  { value: "mid", label: "Medio" },
  { value: "premium", label: "Premium" },
];

export const AVAILABILITY_OPTIONS: { value: AvailabilityStatus; label: string }[] = [
  { value: "available", label: "Disponible" },
  { value: "on_request", label: "A confirmar" },
  { value: "out_of_stock", label: "Sin stock" },
];

export const SPECIES_LABEL: Record<Species, string> = {
  dog: "Perro",
  cat: "Gato",
  general: "General",
};

export const TIER_LABEL: Record<ProductTier, string> = {
  economy: "Económico",
  mid: "Medio",
  premium: "Premium",
};

export const AVAILABILITY_LABEL: Record<AvailabilityStatus, string> = {
  available: "Disponible",
  on_request: "A confirmar",
  out_of_stock: "Sin stock",
};
