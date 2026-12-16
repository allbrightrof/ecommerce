export interface OrderItem {
  _id?: string;
  product: string;
  name: string;
  price: number; // in kobo
  quantity: number;
  subtotal: number; // in kobo
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "failed";

export interface Order {
  _id: string;
  user:
    | string
    | {
        _id: string;
        name: string;
        email: string;
      };
  items: OrderItem[];
  totalAmount: number; // in kobo
  status: OrderStatus;
  paymentReference?: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface OrdersPagination {
  page: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
}

export interface OrdersResponse {
  message: string;
  pagination: OrdersPagination;
  orders: Order[];
}

export interface SingleOrderResponse {
  message: string;
  order: Order;
}

