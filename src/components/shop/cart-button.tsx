"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/modules/cart/cart-context";

export function CartButton() {
  const { totalCount } = useCart();

  return (
    <Link
      href="/carrito"
      className="relative inline-flex h-10 items-center gap-2 rounded-pill border border-brand-espresso/20 px-4 text-sm font-medium text-brand-espresso transition-colors hover:bg-brand-sand/50"
      aria-label={`Carrito (${totalCount} productos)`}
    >
      <ShoppingBag className="h-4 w-4" aria-hidden />
      <span className="hidden sm:inline">Carrito</span>
      {totalCount > 0 ? (
        <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-green-forest px-1 text-xs font-semibold text-neutral-white">
          {totalCount}
        </span>
      ) : null}
    </Link>
  );
}
