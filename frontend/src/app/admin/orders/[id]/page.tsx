"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ArrowLeft, Loader2 } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import {
  getSingleOrderAdminApi,
  updateOrderStatusApi,
  ApiError,
} from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order, OrderStatus } from "@/types/order";

const ALLOWED_STATUSES: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_COLORS: Record<string, string> = {
  pending: "#F59E0B",
  processing: "#3B82F6",
  shipped: "#8B5CF6",
  delivered: "#22C55E",
  cancelled: "#EF4444",
};

function AdminOrderDetailContent() {
  const params = useParams();
  const orderId = String(params.id ?? "");
  const router = useRouter();
  const { adminToken, adminLogout } = useAdmin();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("pending");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    if (!adminToken || !orderId) return;

    getSingleOrderAdminApi(orderId, adminToken)
      .then((res) => {
        setOrder(res.order);
        setSelectedStatus(res.order.status);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          adminLogout();
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : "Order not found or access denied."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [adminToken, orderId, adminLogout]);

  function handleUpdateStatus() {
    if (!adminToken || !order) return;
    setIsUpdating(true);
    setUpdateError("");
    setUpdateSuccess(false);

    updateOrderStatusApi(order._id, selectedStatus, adminToken)
      .then((res) => {
        setOrder(res.order);
        setSelectedStatus(res.order.status);
        setUpdateSuccess(true);
        setTimeout(() => setUpdateSuccess(false), 3000);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setUpdateError(err.message);
        } else {
          setUpdateError("Failed to update status.");
        }
      })
      .finally(() => {
        setIsUpdating(false);
      });
  }

  if (isLoading) {
    return (
      <div className="flex justify-center p-10">
        <Loader2 className="h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="p-8 text-center">
        <p className="mb-4 text-sm text-muted">
          {error || "Order not found."}
        </p>
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-accent hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Back</span>
        </button>
      </div>
    );
  }

  const userObj =
    order.user && typeof order.user === "object"
      ? (order.user as { name?: string; email?: string })
      : null;

  return (
    <div className="p-6 sm:p-8 max-w-4xl">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/admin" className="hover:text-foreground">Dashboard</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link href="/admin/orders" className="hover:text-foreground">Orders</Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="font-medium text-foreground">{orderId.slice(-8).toUpperCase()}</span>
      </nav>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-lg font-semibold tracking-wide" style={{ color: "#202020" }}>
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-xs mt-0.5" style={{ color: "#777777" }}>
            Placed{" "}
            {new Date(order.createdAt).toLocaleDateString("en-NG", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className="px-3 py-1 rounded-full text-xs font-medium capitalize"
            style={{
              background: `${STATUS_COLORS[order.status] ?? "#777"}22`,
              color: STATUS_COLORS[order.status] ?? "#777",
            }}
          >
            {order.status}
          </span>
          <span
            className="px-3 py-1 rounded-full text-xs font-medium capitalize"
            style={{
              background: order.paymentStatus === "paid" ? "#22C55E22" : "#F59E0B22",
              color: order.paymentStatus === "paid" ? "#22C55E" : "#F59E0B",
            }}
          >
            {order.paymentStatus}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left: Items + Info ────────────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-5">
          {/* Order items */}
          <div
            className="rounded-sm border overflow-hidden"
            style={{ background: "#FFFFFF", borderColor: "#E8E5DF" }}
          >
            <div
              className="px-5 py-3 border-b text-xs tracking-widest uppercase font-medium"
              style={{ borderColor: "#E8E5DF", color: "#777777" }}
            >
              Items ({order.items.length})
            </div>
            {order.items.map((item, idx) => (
              <div
                key={item._id ?? idx}
                className={`flex items-center justify-between px-5 py-3 ${
                  idx < order.items.length - 1 ? "border-b" : ""
                }`}
                style={{ borderColor: "#E8E5DF" }}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate" style={{ color: "#202020" }}>
                    {item.name}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: "#777777" }}>
                    Qty: {item.quantity} &times; {formatKoboToNaira(item.price)}
                  </p>
                </div>
                <div className="text-sm font-medium ml-4" style={{ color: "#202020" }}>
                  {formatKoboToNaira(item.subtotal)}
                </div>
              </div>
            ))}
            <div
              className="flex justify-between items-center px-5 py-3 border-t"
              style={{ borderColor: "#E8E5DF", background: "#F7F6F2" }}
            >
              <span className="text-sm font-semibold" style={{ color: "#202020" }}>Total</span>
              <span className="text-sm font-semibold" style={{ color: "#202020" }}>
                {formatKoboToNaira(order.totalAmount)}
              </span>
            </div>
          </div>

          {/* Customer info */}
          <div
            className="rounded-sm border p-5"
            style={{ background: "#FFFFFF", borderColor: "#E8E5DF" }}
          >
            <h3
              className="text-xs tracking-widest uppercase font-medium mb-3"
              style={{ color: "#777777" }}
            >
              Customer
            </h3>
            {userObj ? (
              <>
                <p className="text-sm font-medium" style={{ color: "#202020" }}>
                  {userObj.name ?? "—"}
                </p>
                <p className="text-sm" style={{ color: "#777777" }}>
                  {userObj.email ?? "—"}
                </p>
              </>
            ) : (
              <p className="text-sm" style={{ color: "#777777" }}>
                Customer ID: {String(order.user)}
              </p>
            )}
          </div>

          {/* Payment reference */}
          {order.paymentReference && (
            <div
              className="rounded-sm border p-5"
              style={{ background: "#FFFFFF", borderColor: "#E8E5DF" }}
            >
              <h3
                className="text-xs tracking-widest uppercase font-medium mb-2"
                style={{ color: "#777777" }}
              >
                Payment Reference
              </h3>
              <p className="text-xs font-mono" style={{ color: "#202020" }}>
                {order.paymentReference}
              </p>
            </div>
          )}
        </div>

        {/* ── Right: Update status ──────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <div
            className="rounded-sm border p-5 sticky top-4"
            style={{ background: "#FFFFFF", borderColor: "#E8E5DF" }}
          >
            <h3
              className="text-xs tracking-widest uppercase font-medium mb-4"
              style={{ color: "#777777" }}
            >
              Update Status
            </h3>

            {updateSuccess && (
              <div
                className="mb-3 px-3 py-2 rounded-sm text-xs border"
                style={{ background: "#F0F9F4", borderColor: "#E8E5DF", color: "#22C55E" }}
              >
                Status updated successfully.
              </div>
            )}
            {updateError && (
              <div
                className="mb-3 px-3 py-2 rounded-sm text-xs border"
                style={{ background: "#FFF5F5", borderColor: "#E8E5DF", color: "#EF4444" }}
              >
                {updateError}
              </div>
            )}

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as OrderStatus)}
              className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none mb-3"
              style={{ borderColor: "#E8E5DF", color: "#202020", background: "#FFFFFF" }}
            >
              {ALLOWED_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>

            <button
              onClick={handleUpdateStatus}
              disabled={isUpdating || selectedStatus === order.status}
              className="w-full py-2.5 text-sm font-medium text-white rounded-sm transition-opacity hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: "#B58B5A" }}
            >
              {isUpdating ? "Saving…" : "Save Status"}
            </button>

            {selectedStatus === order.status && !isUpdating && (
              <p className="mt-2 text-xs text-center" style={{ color: "#777777" }}>
                Already set to &ldquo;{order.status}&rdquo;
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminOrderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center p-10">
          <Loader2 className="h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
        </div>
      }
    >
      <AdminOrderDetailContent />
    </Suspense>
  );
}
