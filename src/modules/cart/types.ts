export type CartItem = {
  productId: string;
  name: string;
  presentation: string | null;
  price: number | null;
  quantity: number;
  imageUrl: string | null;
};

export type Cart = {
  items: CartItem[];
};

export const CART_STORAGE_KEY = "petshop-luke-cart-v1";
