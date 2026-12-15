"use client";

import * as React from "react";
import { CART_STORAGE_KEY, type CartItem } from "./types";

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  addItem: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  removeItem: (productId: string) => void;
  setQuantity: (productId: string, quantity: number) => void;
  clear: () => void;
  totalCount: number;
};

const CartContext = React.createContext<CartContextValue | null>(null);

function loadItems(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (x): x is CartItem =>
          x !== null &&
          typeof x === "object" &&
          typeof (x as CartItem).productId === "string" &&
          typeof (x as CartItem).name === "string" &&
          typeof (x as CartItem).quantity === "number" &&
          (x as CartItem).quantity > 0,
      )
      .map((x) => ({ ...x, quantity: Math.max(1, Math.floor(x.quantity)) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setItems(loadItems());
    setReady(true);
  }, []);

  React.useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const addItem = React.useCallback((item: Omit<CartItem, "quantity">, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find((p) => p.productId === item.productId);
      const addQty = Math.max(1, Math.floor(qty));
      if (existing) {
        return prev.map((p) =>
          p.productId === item.productId ? { ...p, quantity: p.quantity + addQty } : p,
        );
      }
      return [...prev, { ...item, quantity: addQty }];
    });
  }, []);

  const removeItem = React.useCallback((productId: string) => {
    setItems((prev) => prev.filter((p) => p.productId !== productId));
  }, []);

  const setQuantity = React.useCallback((productId: string, quantity: number) => {
    const q = Math.floor(quantity);
    setItems((prev) => {
      if (q <= 0) return prev.filter((p) => p.productId !== productId);
      return prev.map((p) => (p.productId === productId ? { ...p, quantity: q } : p));
    });
  }, []);

  const clear = React.useCallback(() => setItems([]), []);

  const totalCount = React.useMemo(() => items.reduce((acc, i) => acc + i.quantity, 0), [items]);

  const value = React.useMemo(
    () => ({ items, ready, addItem, removeItem, setQuantity, clear, totalCount }),
    [items, ready, addItem, removeItem, setQuantity, clear, totalCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = React.useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>.");
  return ctx;
}
