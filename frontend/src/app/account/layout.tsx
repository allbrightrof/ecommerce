"use client";

import { useEffect, Suspense } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { User, Package, ShoppingBag, LogOut } from "lucide-react";
import AnnouncementBar from "@/components/layout/AnnouncementBar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useAuth } from "@/context/AuthContext";

function AccountLayoutInner({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (!isLoading && !isAuthenticated) {
    return null;
  }

  const navLinks = [
    { name: "Overview", href: "/account", icon: User },
    { name: "My Orders", href: "/account/orders", icon: Package },
    { name: "Shopping Bag", href: "/cart", icon: ShoppingBag },
  ];

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      <AnnouncementBar />
      <Navbar />

      <main className="mx-auto min-h-[75vh] w-full max-w-7xl px-4 py-10 sm:px-6 md:py-16">
        {/* Account Header */}
        <div className="animate-fade-up mb-10 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
              Customer Account
            </p>
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
              Welcome, {user?.name || "Customer"}
            </h1>
            <p className="mt-1 text-sm text-muted">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 self-start border border-border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted transition hover:border-foreground hover:text-foreground sm:self-auto cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Account Navigation Tabs */}
        <div className="mb-10 flex flex-wrap gap-2.5 border-b border-border pb-5">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                  isActive
                    ? "bg-foreground text-white"
                    : "border border-border bg-white text-muted hover:border-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>{link.name}</span>
              </Link>
            );
          })}
        </div>

        {children}
      </main>

      <Footer />
    </>
  );
}

export default function AccountLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <>
          <AnnouncementBar />
          <Navbar />
          <main className="mx-auto min-h-[60vh] w-full max-w-7xl px-6 py-20">
            <div className="mb-6 h-8 w-48 animate-pulse bg-[#E8E5DF]" />
            <div className="h-64 w-full animate-pulse border border-border bg-white" />
          </main>
          <Footer />
        </>
      }
    >
      <AccountLayoutInner>{children}</AccountLayoutInner>
    </Suspense>
  );
}
