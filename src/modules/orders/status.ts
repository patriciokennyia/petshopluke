import type { Database } from "@/database/types";

export type OrderStatus = Database["public"]["Enums"]["order_status"];

export const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "in_review",
  "price_quoted",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pendiente",
  in_review: "En revisión",
  price_quoted: "Precio cotizado",
  confirmed: "Confirmado",
  preparing: "Preparando",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

type BadgeVariant = "default" | "camel" | "olive" | "premium" | "outline";

export function orderStatusBadge(status: OrderStatus): {
  variant: BadgeVariant;
  className?: string;
} {
  switch (status) {
    case "pending":
      return { variant: "camel" };
    case "in_review":
      return { variant: "default" };
    case "price_quoted":
    case "confirmed":
    case "preparing":
    case "shipped":
      return { variant: "olive" };
    case "delivered":
      return { variant: "premium" };
    case "cancelled":
      return { variant: "outline", className: "text-danger" };
    default:
      return { variant: "default" };
  }
}
