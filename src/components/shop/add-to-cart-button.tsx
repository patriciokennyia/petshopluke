"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/modules/cart/cart-context";
import type { CartItem } from "@/modules/cart/types";

export function AddToCartButton({
  item,
  className,
  size = "sm",
  label = "Agregar",
}: {
  item: Omit<CartItem, "quantity">;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}) {
  const { addItem } = useCart();

  return (
    <Button type="button" variant="primary" size={size} className={className} onClick={() => addItem(item)}>
      <Plus className="h-4 w-4" aria-hidden />
      {label}
    </Button>
  );
}
