"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { User, Package, ArrowRight, Sparkles, ShoppingBag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { getMyOrdersApi } from "@/lib/api";
import { formatKoboToNaira } from "@/lib/utils";
import type { Order } from "@/types/order";

export default function AccountOverviewPage() {
  const { user, token } = useAuth();
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [totalOrdersCount, setTotalOrdersCount] = useState<number>(0);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    if (!token) return;

    getMyOrdersApi(1, 3, token)
      .then((res) => {
        if (isMounted) {
          setRecentOrders(res.orders || []);
          setTotalOrdersCount(res.pagination?.totalOrders || 0);
          setIsLoadingOrders(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error("Failed to load recent orders:", err);
          setIsLoadingOrders(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  return (
    <div className="animate-fade-up space-y-12">
      {/* Profile & Info Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <div className="border border-border bg-white p-6 sm:p-8 transition hover:border-accent/50">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Personal Information
            </p>
            <User className="h-4 w-4 text-accent" strokeWidth={1.75} />
          </div>
          <p className="text-lg font-semibold text-foreground">
            {user?.name || "Customer"}
          </p>
          <p className="mt-1 text-sm text-muted">{user?.email}</p>
          <span className="mt-5 inline-block border border-border bg-background px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-foreground">
            Customer Account
          </span>
        </div>

        {/* Orders Summary Card */}
        <div className="flex flex-col justify-between border border-border bg-white p-6 sm:p-8 transition hover:border-accent/50">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
                Your Orders
              </p>
              <Package className="h-4 w-4 text-accent" strokeWidth={1.75} />
            </div>
            <p className="font-display text-4xl font-semibold text-foreground">
              {isLoadingOrders ? "…" : totalOrdersCount}
            </p>
            <p className="mt-1 text-sm text-muted">
              Total orders placed to date
            </p>
          </div>
          <Link
            href="/account/orders"
            className="group mt-6 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent transition hover:text-foreground"
          >
            <span>View all orders</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              strokeWidth={1.75}
            />
          </Link>
        </div>

        {/* Quick Actions Card */}
        <div className="flex flex-col justify-between border border-border bg-white p-6 sm:p-8 transition hover:border-accent/50">
          <div>
            <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Quick Actions
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 text-foreground transition hover:text-accent"
                >
                  <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
                  <span>Explore latest arrivals</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="inline-flex items-center gap-2 text-foreground transition hover:text-accent"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
                  <span>View your shopping bag</span>
                </Link>
              </li>
            </ul>
          </div>
          <p className="mt-6 text-xs text-muted">
            Safe payments via Paystack &amp; fast nationwide delivery.
          </p>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div>
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-2xl font-medium tracking-tight text-foreground">
            Recent Orders
          </h2>
          {recentOrders.length > 0 && (
            <Link
              href="/account/orders"
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent transition hover:text-foreground"
            >
              <span>View All ({totalOrdersCount})</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          )}
        </div>

        {isLoadingOrders ? (
          <div className="h-32 w-full animate-pulse border border-border bg-white" />
        ) : recentOrders.length > 0 ? (
          <div className="divide-y divide-border border border-border bg-white">
            {recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-col justify-between gap-4 p-6 transition hover:bg-background/50 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      #{order._id.slice(-8).toUpperCase()}
                    </span>
                    <span className="border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium capitalize text-foreground">
                      {order.status}
                    </span>
                    <span
                      className={`border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                        order.paymentStatus === "paid"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : "border-amber-200 bg-amber-50 text-amber-800"
                      }`}
                    >
                      {order.paymentStatus}
                    </span>
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
                    {order.items.length} item
                    {order.items.length !== 1 ? "s" : ""}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold text-foreground">
                    {formatKoboToNaira(order.totalAmount)}
                  </span>
                  <Link
                    href={`/account/orders/${order._id}`}
                    className="border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-border bg-white p-10 text-center">
            <p className="text-sm font-medium text-foreground">
              No orders placed yet
            </p>
            <p className="mt-1 text-xs text-muted">
              Start exploring our collection to place your first order.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-block bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-accent"
            >
              Shop Now
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
