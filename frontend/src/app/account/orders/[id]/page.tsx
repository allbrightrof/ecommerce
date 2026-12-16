"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getOrderByIdApi } from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order } from "@/types/order";

function OrderDetailContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;
  const { token } = useAuth();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId || !token) return;

    let isMounted = true;

    getOrderByIdApi(orderId, token)
      .then((res) => {
        if (isMounted) {
          setOrder(res.order);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error("Failed to load order details:", err);
          setError(
            err instanceof Error ? err.message : "Failed to load order details."
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [orderId, token]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-36 bg-gray-200 animate-pulse" />
        <div className="h-10 w-72 bg-gray-200 animate-pulse" />
        <div className="h-64 w-full bg-gray-100 animate-pulse border border-border" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="border border-border bg-white p-12 text-center">
        <h2 className="text-xl font-semibold tracking-tight">Order Not Found</h2>
        <p className="mt-2 text-sm text-muted">
          {error || "We could not find the order you requested."}
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/account/orders"
            className="bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent"
          >
            Back to Orders
          </Link>
          <button
            type="button"
            onClick={() => router.back()}
            className="border border-border px-6 py-3 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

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
    <div className="space-y-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-muted">
        <Link href="/account" className="transition hover:text-foreground">
          Account
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link href="/account/orders" className="transition hover:text-foreground">
          Orders
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="font-medium text-foreground">
          #{order._id.slice(-8).toUpperCase()}
        </span>
      </nav>

      {/* Order Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <span
              className={`border px-3 py-1 text-xs font-medium capitalize ${getOrderStatusBadge(
                order.status
              )}`}
            >
              Order: {order.status}
            </span>
            <span
              className={`border px-3 py-1 text-xs font-medium capitalize ${getPaymentStatusBadge(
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
        </div>

        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 self-start text-xs font-semibold uppercase tracking-wider text-accent transition hover:text-foreground sm:self-auto"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>All Orders</span>
        </Link>
      </div>

      {/* Unpaid Warning Banner & Action */}
      {order.paymentStatus === "unpaid" && (
        <div className="flex flex-col gap-4 border border-amber-200 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Payment Pending
            </p>
            <p className="mt-1 text-xs text-amber-800">
              This order has not been paid yet. Complete your payment securely through Paystack to begin processing.
            </p>
          </div>
          <Link
            href={`/checkout?orderId=${order._id}`}
            className="bg-foreground px-6 py-3 text-center text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent whitespace-nowrap"
          >
            Pay Now
          </Link>
        </div>
      )}

      {/* Order Details Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Items Table */}
        <div className="lg:col-span-2 border border-border bg-white">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-sm font-semibold">Items in this Order ({order.items.length})</h2>
          </div>

          <div className="divide-y divide-border">
            {order.items.map((item, index) => (
              <div
                key={item._id || index}
                className="flex items-center justify-between p-6"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Unit price: {formatKoboToNaira(item.price)} • Quantity: {item.quantity}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-bold text-foreground">
                    {formatKoboToNaira(item.subtotal)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="space-y-6">
          <div className="border border-border bg-white p-6">
            <h2 className="text-sm font-semibold mb-4">Payment Summary</h2>

            <div className="space-y-3 text-xs border-b border-border pb-4">
              <div className="flex justify-between">
                <span className="text-muted">Items Subtotal</span>
                <span className="font-medium text-foreground">
                  {formatKoboToNaira(order.totalAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Delivery</span>
                <span className="font-medium text-emerald-700">
                  {order.totalAmount >= 10000000 ? "FREE" : "Included"}
                </span>
              </div>
            </div>

            <div className="mt-4 flex justify-between text-sm font-bold">
              <span>Total Paid / Due</span>
              <span>{formatKoboToNaira(order.totalAmount)}</span>
            </div>

            {order.paymentReference && (
              <div className="mt-6 border-t border-border pt-4 text-[11px] text-muted">
                <p className="font-semibold text-foreground mb-1">Paystack Reference:</p>
                <p className="font-mono break-all">{order.paymentReference}</p>
              </div>
            )}
          </div>

          {/* Need help note */}
          <div className="border border-border bg-white p-6 text-xs text-muted">
            <p className="font-semibold text-foreground mb-1">Customer Support</p>
            <p>
              Have a question about this order? Contact our support team with your order ID.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="h-6 w-36 bg-gray-200 animate-pulse" />
          <div className="h-10 w-72 bg-gray-200 animate-pulse" />
          <div className="h-64 w-full bg-gray-100 animate-pulse border border-border" />
        </div>
      }
    >
      <OrderDetailContent />
    </Suspense>
  );
}

