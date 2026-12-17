"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Loader2, ArrowRight } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { getAllOrdersAdminApi, ApiError } from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order } from "@/types/order";

const STATUS_COLORS: Record<string, string> = {
  pending: "#F59E0B",
  processing: "#3B82F6",
  shipped: "#8B5CF6",
  delivered: "#22C55E",
  cancelled: "#EF4444",
};

export default function AdminOrdersPage() {
  const { adminToken, adminLogout } = useAdmin();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!adminToken) return;

    getAllOrdersAdminApi(adminToken)
      .then((res) => {
        setOrders(res.orders);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          adminLogout();
          return;
        }
        setError(
          err instanceof Error
            ? `Failed to load orders: ${err.message}`
            : "Failed to load orders."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [adminToken, adminLogout]);

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const userObj =
      o.user && typeof o.user === "object"
        ? (o.user as { name?: string; email?: string })
        : null;
    const customerText = `${userObj?.name ?? ""} ${userObj?.email ?? ""}`.toLowerCase();
    const matchesSearch =
      !search ||
      o._id.toLowerCase().includes(search.toLowerCase()) ||
      customerText.includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="animate-fade-up p-6 sm:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            Fulfillment
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
            Orders
          </h1>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
          <div className="relative w-full sm:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.75} />
            <input
              type="text"
              placeholder="Search by ID or customer…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-border bg-white py-2.5 pl-9 pr-3 text-sm text-foreground outline-none focus:border-foreground"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full border border-border bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:border-foreground sm:w-auto cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-border bg-white">
        {isLoading ? (
          <div className="p-10 text-center">
            <Loader2 className="mx-auto h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
          </div>
        ) : error ? (
          <p className="p-8 text-sm text-center" style={{ color: "#777777" }}>
            {error}
          </p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-sm text-center" style={{ color: "#777777" }}>
            No orders found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #E8E5DF" }}>
                  {["Order ID", "Customer", "Items", "Total", "Status", "Payment", "Date", ""].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-5 py-3 text-left text-xs tracking-widest uppercase font-medium whitespace-nowrap"
                        style={{ color: "#777777" }}
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((order) => {
                  const userObj =
                    order.user && typeof order.user === "object"
                      ? (order.user as { name?: string; email?: string })
                      : null;
                  return (
                    <tr
                      key={order._id}
                      className="hover:bg-gray-50 transition-colors"
                      style={{ borderBottom: "1px solid #E8E5DF" }}
                    >
                      <td className="px-5 py-3 font-mono text-xs" style={{ color: "#777777" }}>
                        {order._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-5 py-3" style={{ color: "#202020" }}>
                        <div>{userObj?.name ?? "—"}</div>
                        <div className="text-xs" style={{ color: "#777777" }}>
                          {userObj?.email ?? ""}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-center" style={{ color: "#777777" }}>
                        {order.items.length}
                      </td>
                      <td className="px-5 py-3 font-medium" style={{ color: "#202020" }}>
                        {formatKoboToNaira(order.totalAmount)}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                          style={{
                            background: `${STATUS_COLORS[order.status] ?? "#777"}22`,
                            color: STATUS_COLORS[order.status] ?? "#777",
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className="px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                          style={{
                            background:
                              order.paymentStatus === "paid" ? "#22C55E22" : "#F59E0B22",
                            color: order.paymentStatus === "paid" ? "#22C55E" : "#F59E0B",
                          }}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-xs whitespace-nowrap" style={{ color: "#777777" }}>
                        {new Date(order.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-accent hover:text-foreground"
                        >
                          <span>View</span>
                          <ArrowRight className="h-3 w-3" strokeWidth={1.75} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs" style={{ color: "#777777" }}>
        {filtered.length} order{filtered.length !== 1 ? "s" : ""} shown
      </p>
    </div>
  );
}
