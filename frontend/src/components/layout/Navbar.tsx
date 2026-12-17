"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, User, ShoppingBag, Menu, X, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Shop All", href: "/shop" },
  { label: "Fashion", href: "/shop?category=fashion" },
  { label: "Electronics", href: "/shop?category=electronics" },
  { label: "Home & Living", href: "/shop?category=home-living" },
];

function NavbarContent() {
  const { itemCount } = useCart();
  const { isAuthenticated, user } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const currentCat = searchParams.get("category") || "";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/shop") return pathname === "/shop" && !currentCat;
    const cat = href.split("category=")[1];
    return pathname === "/shop" && currentCat === cat;
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-border bg-white/90 shadow-[0_8px_30px_rgba(32,32,32,0.05)] backdrop-blur-md"
          : "border-border/80 bg-white/95 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 md:py-4 lg:py-5">
        {/* Left: Mobile/Tablet menu toggle + Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center border border-border text-foreground transition hover:border-foreground lg:hidden cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>

          <Link
            href="/"
            className="group flex items-baseline gap-0.5 text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            <span className="font-display text-2xl font-semibold tracking-[0.06em] sm:text-[28px]">
              EVERYDAY
            </span>
            <span className="text-accent transition-transform duration-300 group-hover:scale-125">
              .
            </span>
          </Link>
        </div>

        {/* Center: Desktop Nav */}
        <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors ${
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-accent transition-transform duration-300 origin-left ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-5">
          <Link
            href="/shop"
            aria-label="Search products"
            className="inline-flex h-9 w-9 items-center justify-center text-foreground transition-colors hover:text-accent"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.65} />
          </Link>

          <Link
            href={isAuthenticated ? "/account" : "/login"}
            aria-label={
              isAuthenticated
                ? `Account (${user?.name || "Customer"})`
                : "Sign In"
            }
            className="relative inline-flex h-9 w-9 items-center justify-center text-foreground transition-colors hover:text-accent"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.65} />
            {isAuthenticated && (
              <span className="absolute right-1.5 top-1.5 block h-2 w-2 rounded-full bg-emerald-600 ring-2 ring-white" />
            )}
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="group relative inline-flex h-9 items-center gap-2 border border-border bg-background/60 px-3 text-foreground transition-all hover:border-foreground hover:bg-foreground hover:text-white"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.7} />
            <span className="hidden text-[11px] font-semibold uppercase tracking-wider sm:inline">
              Bag
            </span>
            {itemCount > 0 && (
              <span
                key={itemCount}
                className="animate-badge-pop flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white"
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <div className="animate-slide-down border-t border-border bg-white px-4 py-5 sm:px-6 lg:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between border-b border-border/60 py-3.5 text-sm font-medium transition-colors ${
                    active ? "text-accent" : "text-foreground"
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowRight className="h-4 w-4 text-muted" strokeWidth={1.5} />
                </Link>
              );
            })}
            <Link
              href={isAuthenticated ? "/account" : "/login"}
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-between pt-4 text-xs font-semibold uppercase tracking-[0.15em] text-accent"
            >
              <span>{isAuthenticated ? "My Account" : "Sign In / Register"}</span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export default function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 border-b border-border bg-white h-[73px]" />
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
