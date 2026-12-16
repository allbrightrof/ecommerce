import type { Product } from "./product";

export interface CartItem {
  product: Product;
  quantity: number;
  subtotal: number; // Stored in kobo by the backend
}

export interface CartResponse {
  cartId: string;
  items: CartItem[];
  totalAmount: number; // Stored in kobo by the backend
}

