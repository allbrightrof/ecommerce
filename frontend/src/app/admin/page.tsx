"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShoppingBag, Clock, Package, Banknote, ArrowRight } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import { getAllOrdersAdminApi, getProducts, ApiError } from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order } from "@/types/order";

interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  pendingOrders: number;
  totalProducts: number;
  recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const { adminToken, adminLogout } = useAdmin();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!adminToken) return;

    Promise.all([
      getAllOrdersAdminApi(adminToken),
      getProducts({ limit: 1 }),
    ])
      .then(([ordersRes, productsRes]) => {
        const orders = ordersRes.orders;
        const totalRevenue = orders
          .filter((o) => o.paymentStatus === "paid")
          .reduce((sum, o) => sum + o.totalAmount, 0);
        const pendingOrders = orders.filter((o) => o.status === "pending").length;

        setStats({
          totalOrders: ordersRes.totalOrders,
          totalRevenue,
          pendingOrders,
          totalProducts: productsRes.totalProducts,
          recentOrders: orders.slice(0, 5),
        });
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          adminLogout();
          return;
        }
        setError(
          err instanceof Error
            ? `Failed to load dashboard data: ${err.message}`
            : "Failed to load dashboard data."
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [adminToken, adminLogout]);

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-7 w-40 bg-[#E8E5DF]" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 border border-border bg-white" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-muted">{error}</p>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Orders",
      value: String(stats?.totalOrders ?? 0),
      href: "/admin/orders",
      icon: ShoppingBag,
    },
    {
      label: "Pending Orders",
      value: String(stats?.pendingOrders ?? 0),
      href: "/admin/orders",
      icon: Clock,
    },
    {
      label: "Total Products",
      value: String(stats?.totalProducts ?? 0),
      href: "/admin/products",
      icon: Package,
    },
    {
      label: "Revenue (Paid)",
      value: formatKoboToNaira(stats?.totalRevenue ?? 0),
      href: "/admin/orders",
      icon: Banknote,
    },
  ];

  const statusColors: Record<string, string> = {
    pending: "#D97706",
    processing: "#2563EB",
    shipped: "#7C3AED",
    delivered: "#16A34A",
    cancelled: "#DC2626",
  };

  return (
    <div className="animate-fade-up p-6 sm:p-8 lg:p-10">
      <div className="mb-8">
        <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
          Store Overview
        </p>
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          Dashboard
        </h1>
      </div>

      {/* Stat cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group border border-border bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-accent"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {card.label}
                </p>
                <Icon
                  className="h-4 w-4 text-accent transition-transform group-hover:scale-110"
                  strokeWidth={1.75}
                />
              </div>
              <p className="text-2xl font-semibold text-foreground">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent orders */}
      <div className="border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-sm font-semibold text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent hover:text-foreground"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </Link>
        </div>

        {(stats?.recentOrders.length ?? 0) === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-muted">
            No orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-background/50">
                  {["Order ID", "Customer", "Total", "Status", "Payment", "Date"].map(
                    (h) => (
                      <th
                        key={h}
                        className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.16em] text-muted"
                      >
                        {h}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {stats?.recentOrders.map((order) => {
                  const userObj =
                    order.user && typeof order.user === "object"
                      ? (order.user as { name?: string; email?: string })
                      : null;
                  return (
                    <tr
                      key={order._id}
                      className="transition-colors hover:bg-background/60"
                    >
                      <td className="px-6 py-3.5">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="font-mono text-xs font-semibold text-accent hover:underline"
                        >
                          {order._id.slice(-8).toUpperCase()}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5 text-foreground">
                        {userObj?.name ?? userObj?.email ?? "—"}
                      </td>
                      <td className="px-6 py-3.5 font-medium text-foreground">
                        {formatKoboToNaira(order.totalAmount)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
                          style={{
                            background: `${statusColors[order.status] ?? "#777"}18`,
                            color: statusColors[order.status] ?? "#777",
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
                          style={{
                            background:
                              order.paymentStatus === "paid"
                                ? "#16A34A18"
                                : "#D9770618",
                            color:
                              order.paymentStatus === "paid"
                                ? "#16A34A"
                                : "#D97706",
                          }}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-xs text-muted">
                        {new Date(order.createdAt).toLocaleDateString("en-NG", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
