"use client";

import React, { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Loader2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";

const NAV_LINKS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
];

function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, isLoading, adminUser, adminLogout } = useAdmin();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAdmin && pathname !== "/admin/login") {
      router.replace("/admin/login");
    }
  }, [isLoading, isAdmin, pathname, router]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!isLoading && !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" strokeWidth={1.75} />
      </div>
    );
  }

  function handleLogout() {
    adminLogout();
    router.replace("/admin/login");
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-foreground">
      {/* Mobile Header */}
      <header className="flex items-center justify-between border-b border-border bg-white px-5 py-4 md:hidden">
        <div>
          <Link
            href="/admin"
            className="font-display text-xl font-semibold tracking-[0.08em] text-foreground"
          >
            EVERYDAY<span className="text-accent">.</span>
          </Link>
          <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            Admin
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Toggle admin menu"
          className="inline-flex h-9 w-9 items-center justify-center border border-border text-foreground cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Menu className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="animate-slide-down border-b border-border bg-white px-5 py-4 md:hidden">
          <nav className="space-y-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive =
                link.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#FFF8F0] text-accent"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted hover:text-red-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.75} />
              <span>Sign Out</span>
            </button>
          </nav>
        </div>
      )}

      {/* Desktop/Tablet Sidebar */}
      <aside className="hidden w-56 flex-shrink-0 flex-col border-r border-border bg-white md:flex lg:w-64">
        <div className="border-b border-border px-6 py-6">
          <Link
            href="/admin"
            className="font-display text-2xl font-semibold tracking-[0.06em] text-foreground"
          >
            EVERYDAY<span className="text-accent">.</span>
          </Link>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
            Admin Console
          </p>
        </div>

        <nav className="flex-1 space-y-1 py-5 px-3">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-all ${
                  isActive
                    ? "border-l-2 border-accent bg-[#FFF8F0] text-accent"
                    : "text-muted hover:bg-background hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border px-6 py-5 space-y-4">
          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-medium text-muted transition hover:text-accent"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>View Storefront</span>
          </Link>

          {adminUser && (
            <p
              className="truncate text-xs text-muted"
              title={adminUser.email}
            >
              {adminUser.email}
            </p>
          )}

          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted transition hover:text-red-700 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main content (min-w-0 prevents wide tables from overflowing flex container) */}
      <main className="flex-1 min-w-0 overflow-auto">{children}</main>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-accent" strokeWidth={1.75} />
        </div>
      }
    >
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </Suspense>
  );
}
