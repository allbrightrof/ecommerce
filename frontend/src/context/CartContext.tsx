"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from "react";
import type { CartItem, CartResponse } from "@/types/cart";
import {
  getCart,
  addToCartApi,
  updateCartItemApi,
  removeCartItemApi,
  clearCartApi,
  ApiError,
} from "@/lib/api";

interface CartContextType {
  cartId: string;
  items: CartItem[];
  totalAmount: number; // in kobo
  itemCount: number;
  isLoading: boolean;
  isUpdating: boolean;
  error: string | null;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  resetCartSession: () => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function createNewCartId(): string {
  const id =
    "cart_" + Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
  if (typeof window !== "undefined") {
    localStorage.setItem("cart_id", id);
  }
  return id;
}

function getOrCreateCartId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("cart_id");
  if (!id) {
    id = createNewCartId();
  }
  return id;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cartId, setCartId] = useState<string>("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [totalAmount, setTotalAmount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const cartIdRef = useRef<string>("");

  const refreshCart = useCallback(async (customCartId?: string) => {
    const activeCartId =
      customCartId || cartIdRef.current || getOrCreateCartId();
    if (!activeCartId) return;

    try {
      const response: CartResponse = await getCart(activeCartId);
      setCartId(activeCartId);
      setItems(response.items || []);
      setTotalAmount(response.totalAmount || 0);
      setError(null);
    } catch (err: unknown) {
      const isNetworkError =
        (err instanceof TypeError && err.message === "Failed to fetch") ||
        (err instanceof ApiError && err.status === 0);
      if (!isNetworkError) {
        console.warn("Unable to refresh cart:", err);
      }
      setError(
        isNetworkError
          ? "Backend server is unreachable. Start the backend server to load your bag."
          : err instanceof Error
          ? err.message
          : "Failed to load cart"
      );
    } finally {
      setIsLoading(false);
      setIsUpdating(false);
    }
  }, []);

  // Initialize cart on mount
  useEffect(() => {
    const id = getOrCreateCartId();
    cartIdRef.current = id;
    refreshCart(id);
  }, [refreshCart]);

  const addItem = useCallback(
    async (productId: string, quantity: number = 1) => {
      let activeCartId = cartIdRef.current;
      if (!activeCartId) {
        activeCartId = getOrCreateCartId();
        setCartId(activeCartId);
        cartIdRef.current = activeCartId;
      }

      setIsUpdating(true);
      setError(null);

      try {
        await addToCartApi(activeCartId, productId, quantity);
        await refreshCart();
      } catch (err: unknown) {
        console.error("Failed to add item to cart:", err);
        setError(err instanceof Error ? err.message : "Could not add item to cart");
        setIsUpdating(false);
        throw err;
      }
    },
    [refreshCart]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const activeCartId = cartIdRef.current;
      if (!activeCartId) return;

      if (quantity < 1) {
        return;
      }

      setIsUpdating(true);
      setError(null);

      try {
        await updateCartItemApi(activeCartId, productId, quantity);
        await refreshCart();
      } catch (err: unknown) {
        console.error("Failed to update cart quantity:", err);
        setError(err instanceof Error ? err.message : "Could not update quantity");
        setIsUpdating(false);
        throw err;
      }
    },
    [refreshCart]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      const activeCartId = cartIdRef.current;
      if (!activeCartId) return;

      setIsUpdating(true);
      setError(null);

      try {
        await removeCartItemApi(activeCartId, productId);
        await refreshCart();
      } catch (err: unknown) {
        console.error("Failed to remove item from cart:", err);
        setError(err instanceof Error ? err.message : "Could not remove item");
        setIsUpdating(false);
        throw err;
      }
    },
    [refreshCart]
  );

  const clearCart = useCallback(async () => {
    const activeCartId = cartIdRef.current;
    if (!activeCartId) return;

    setIsUpdating(true);
    setError(null);

    try {
      await clearCartApi(activeCartId);
      setItems([]);
      setTotalAmount(0);
    } catch (err: unknown) {
      console.error("Failed to clear cart:", err);
      setError(err instanceof Error ? err.message : "Could not clear cart");
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const resetCartSession = useCallback((): string => {
    const freshId = createNewCartId();
    cartIdRef.current = freshId;
    setCartId(freshId);
    setItems([]);
    setTotalAmount(0);
    setError(null);
    return freshId;
  }, []);

  // Listen to custom window events for add to cart and session reset
  useEffect(() => {
    const handleAddEvent = (e: Event) => {
      const customEvent = e as CustomEvent<{
        productId: string;
        quantity?: number;
      }>;
      if (customEvent.detail?.productId) {
        addItem(customEvent.detail.productId, customEvent.detail.quantity || 1).catch(
          () => {}
        );
      }
    };

    const handleResetEvent = () => {
      resetCartSession();
    };

    window.addEventListener("cart:add-item", handleAddEvent);
    window.addEventListener("cart:reset", handleResetEvent);
    return () => {
      window.removeEventListener("cart:add-item", handleAddEvent);
      window.removeEventListener("cart:reset", handleResetEvent);
    };
  }, [addItem, resetCartSession]);

  const itemCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);

  return (
    <CartContext.Provider
      value={{
        cartId,
        items,
        totalAmount,
        itemCount,
        isLoading,
        isUpdating,
        error,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
        resetCartSession,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}

