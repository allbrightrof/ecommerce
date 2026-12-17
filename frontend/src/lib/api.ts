import type { Product, ProductsResponse, ProductQueryParams } from "@/types/product";
import type { CartResponse } from "@/types/cart";
import type { AuthResponse, LoginCredentials, SignupCredentials } from "@/types/auth";
import type { OrdersResponse, SingleOrderResponse, Order } from "@/types/order";

const rawApiBase =
  process.env.NEXT_EVERY_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

const API_BASE = rawApiBase.replace(/\/+$/, "");

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/**
 * Client-side token retrieval
 */
export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("token", token);
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
}

export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("admin_token");
}

export function setAdminToken(token: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("admin_token", token);
}

export function clearAdminToken(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem("admin_token");
}

/**
 * Decode JWT payload expiration (exp) without verifying signature.
 * Returns true if the token is malformed or expired.
 */
export function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64);
    const payload = JSON.parse(json) as { exp?: number };
    if (typeof payload.exp !== "number") return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

/**
 * Generic API fetch wrapper
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const url = `${API_BASE}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has("Content-Type") && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const effectiveToken = token !== undefined ? token : getAuthToken();
  if (effectiveToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${effectiveToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please verify your internet connection and backend API configuration.",
      0
    );
  }

  const contentType = response.headers.get("content-type");
  let data: unknown = null;
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const dataObj =
      data && typeof data === "object"
        ? (data as Record<string, unknown>)
        : null;
    const message =
      (typeof dataObj?.error === "string" && dataObj.error) ||
      (typeof dataObj?.message === "string" && dataObj.message) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

/**
 * Products API methods
 */
export async function getProducts(
  params?: ProductQueryParams
): Promise<ProductsResponse> {
  const searchParams = new URLSearchParams();

  if (params?.category && params.category !== "All") {
    searchParams.set("category", params.category);
  }
  if (params?.search) {
    searchParams.set("search", params.search);
  }
  if (params?.minPrice !== undefined) {
    searchParams.set("minPrice", params.minPrice.toString());
  }
  if (params?.maxPrice !== undefined) {
    searchParams.set("maxPrice", params.maxPrice.toString());
  }
  if (params?.sort) {
    searchParams.set("sort", params.sort);
  }
  if (params?.page) {
    searchParams.set("page", params.page.toString());
  }
  if (params?.limit) {
    searchParams.set("limit", params.limit.toString());
  }

  const queryString = searchParams.toString();
  const endpoint = `/products${queryString ? `?${queryString}` : ""}`;
  return apiFetch<ProductsResponse>(endpoint);
}

export async function getProductById(id: string): Promise<Product> {
  return apiFetch<Product>(`/products/${id}`);
}

/**
 * Cart API methods
 */
export async function getCart(cartId: string): Promise<CartResponse> {
  try {
    return await apiFetch<CartResponse>(`/cart/${encodeURIComponent(cartId)}`);
  } catch (err: unknown) {
    if (err instanceof ApiError && err.status === 404) {
      return {
        cartId,
        items: [],
        totalAmount: 0,
      };
    }
    throw err;
  }
}

export async function addToCartApi(
  cartId: string,
  productId: string,
  quantity: number = 1
): Promise<{ message: string; cart: unknown }> {
  return apiFetch<{ message: string; cart: unknown }>(`/cart`, {
    method: "POST",
    body: JSON.stringify({ cartId, productId, quantity }),
  });
}

export async function updateCartItemApi(
  cartId: string,
  productId: string,
  quantity: number
): Promise<{ message: string; cart: unknown }> {
  return apiFetch<{ message: string; cart: unknown }>(
    `/cart/${encodeURIComponent(cartId)}/${encodeURIComponent(productId)}`,
    {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    }
  );
}

export async function removeCartItemApi(
  cartId: string,
  productId: string
): Promise<{ message: string; cart: unknown }> {
  return apiFetch<{ message: string; cart: unknown }>(
    `/cart/${encodeURIComponent(cartId)}/${encodeURIComponent(productId)}`,
    {
      method: "DELETE",
    }
  );
}

export async function clearCartApi(
  cartId: string
): Promise<{ message: string; cart: unknown }> {
  return apiFetch<{ message: string; cart: unknown }>(
    `/cart/${encodeURIComponent(cartId)}`,
    {
      method: "DELETE",
    }
  );
}

/**
 * Authentication API methods
 */
export async function signupUserApi(
  credentials: SignupCredentials
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/users/signup", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

export async function loginUserApi(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  return apiFetch<AuthResponse>("/users/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
}

/**
 * Customer Orders API methods
 */
export async function getMyOrdersApi(
  page: number = 1,
  limit: number = 10,
  token?: string | null
): Promise<OrdersResponse> {
  return apiFetch<OrdersResponse>(
    `/orders/my-orders?page=${page}&limit=${limit}`,
    {
      method: "GET",
    },
    token
  );
}

export async function getOrderByIdApi(
  orderId: string,
  token?: string | null
): Promise<SingleOrderResponse> {
  return apiFetch<SingleOrderResponse>(
    `/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
    },
    token
  );
}

/**
 * Checkout & Payment API methods
 */
export async function createOrderApi(
  cartId: string,
  token: string
): Promise<{ message: string; order: Order }> {
  return apiFetch<{ message: string; order: Order }>(
    "/orders",
    {
      method: "POST",
      body: JSON.stringify({ cartId }),
    },
    token
  );
}

export async function initializePaymentApi(
  orderId: string,
  token: string
): Promise<{ message: string; authorizationUrl: string; reference: string }> {
  return apiFetch<{ message: string; authorizationUrl: string; reference: string }>(
    "/payments/initialize",
    {
      method: "POST",
      body: JSON.stringify({ orderId }),
    },
    token
  );
}

export async function verifyPaymentApi(
  reference: string,
  token: string
): Promise<{ message: string; paymentStatus: string; orderId: string }> {
  return apiFetch<{ message: string; paymentStatus: string; orderId: string }>(
    "/payments/verify",
    {
      method: "POST",
      body: JSON.stringify({ reference }),
    },
    token
  );
}

/**
 * Admin API methods
 */
export async function adminLoginApi(credentials: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  return apiFetch<AuthResponse>(
    "/admin/login",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    },
    null
  );
}

export async function getAllOrdersAdminApi(
  token: string,
  page: number = 1,
  limit: number = 20
): Promise<{ orders: Order[]; totalOrders: number; pagination: { page: number; limit: number; totalOrders: number; totalPages: number } }> {
  return apiFetch<{ orders: Order[]; totalOrders: number; pagination: { page: number; limit: number; totalOrders: number; totalPages: number } }>(
    `/admin/orders?page=${page}&limit=${limit}`,
    { method: "GET" },
    token
  );
}

export async function getSingleOrderAdminApi(
  orderId: string,
  token: string
): Promise<{ message: string; order: Order }> {
  return apiFetch<{ message: string; order: Order }>(
    `/admin/orders/${encodeURIComponent(orderId)}`,
    { method: "GET" },
    token
  );
}

export async function updateOrderStatusApi(
  orderId: string,
  status: string,
  token: string
): Promise<{ message: string; order: Order }> {
  return apiFetch<{ message: string; order: Order }>(
    `/admin/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    token
  );
}

export async function createProductApi(
  data: {
    name: string;
    description: string;
    price: number;
    image: string;
    category: string;
    stock: number;
  },
  token: string
): Promise<Product> {
  return apiFetch<Product>(
    "/products",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    token
  );
}

export async function updateProductApi(
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    image?: string;
    category?: string;
    stock?: number;
  },
  token: string
): Promise<Product> {
  return apiFetch<Product>(
    `/products/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    },
    token
  );
}

export async function deleteProductApi(
  id: string,
  token: string
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(
    `/products/${encodeURIComponent(id)}`,
    { method: "DELETE" },
    token
  );
}

