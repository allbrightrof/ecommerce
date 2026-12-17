"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getMyOrdersApi } from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order, OrdersPagination } from "@/types/order";

function OrdersContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { token } = useAuth();

  const currentPage = parseInt(searchParams.get("page") || "1", 10) || 1;

  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<OrdersPagination>({
    page: 1,
    limit: 10,
    totalOrders: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let isMounted = true;

    getMyOrdersApi(currentPage, 10, token)
      .then((res) => {
        if (isMounted) {
          setOrders(res.orders || []);
          if (res.pagination) {
            setPagination(res.pagination);
          }
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error("Failed to load customer orders:", err);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load orders at this time."
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token, currentPage]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newPage <= 1) {
      params.delete("page");
    } else {
      params.set("page", newPage.toString());
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  const getOrderStatusBadge = (status: string) => {
    switch (status) {
      case "delivered":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "shipped":
        return "bg-blue-50 text-blue-800 border-blue-200";
      case "processing":
        return "bg-indigo-50 text-indigo-800 border-indigo-200";
      case "cancelled":
        return "bg-gray-100 text-gray-700 border-gray-300";
      default:
        return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-emerald-50 text-emerald-800 border-emerald-200";
      case "failed":
        return "bg-red-50 text-red-800 border-red-200";
      default:
        return "bg-amber-50 text-amber-800 border-amber-200";
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-semibold tracking-tight">Order History</h2>
        <p className="mt-1 text-sm text-muted">
          Review your previous purchases, fulfillment statuses, and payment receipts.
        </p>
      </div>

      {error && (
        <div className="mb-6 border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-800">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 w-full animate-pulse border border-border bg-[#F7F6F2]"
            />
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-6">
          <div className="divide-y divide-border border border-border bg-white">
            {orders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-sm font-bold text-foreground">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </span>

                    {/* Order Status */}
                    <span
                      className={`border px-2.5 py-0.5 text-xs font-medium capitalize ${getOrderStatusBadge(
                        order.status
                      )}`}
                    >
                      Status: {order.status}
                    </span>

                    {/* Payment Status */}
                    <span
                      className={`border px-2.5 py-0.5 text-xs font-medium capitalize ${getPaymentStatusBadge(
                        order.paymentStatus
                      )}`}
                    >
                      Payment: {order.paymentStatus}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-muted">
                    Placed on {new Date(order.createdAt).toLocaleDateString()} at{" "}
                    {new Date(order.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted">
                    <span>
                      {order.items.length} item{order.items.length !== 1 ? "s" : ""}:
                    </span>
                    <span className="max-w-full truncate font-medium text-foreground sm:max-w-xs">
                      {order.items.map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-3 border-t border-border/60 pt-4 sm:border-0 sm:pt-0">
                  <p className="text-base font-bold text-foreground">
                    {formatKoboToNaira(order.totalAmount)}
                  </p>

                  <div className="flex items-center gap-3">
                    {order.paymentStatus === "unpaid" && (
                      <Link
                        href={`/checkout?orderId=${order._id}`}
                        className="bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-foreground"
                      >
                        Pay Now
                      </Link>
                    )}

                    <Link
                      href={`/account/orders/${order._id}`}
                      className="border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-foreground transition hover:border-foreground"
                    >
                      View Order
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                Previous
              </button>

              <span className="text-xs text-muted px-2">
                Page {currentPage} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= pagination.totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="border border-border bg-white p-12 text-center">
          <p className="text-sm font-medium">No orders found</p>
          <p className="mt-1 text-xs text-muted">
            You haven&apos;t placed any orders yet. Explore our shop to get started!
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent"
          >
            Explore Shop
          </Link>
        </div>
      )}
    </div>
  );
}

export default function CustomerOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-8 w-48 bg-gray-200 animate-pulse" />
          <div className="h-64 w-full bg-gray-100 animate-pulse border border-border" />
        </div>
      }
    >
      <OrdersContent />
    </Suspense>
  );
}

