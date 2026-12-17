import Link from "next/link";
import { ShieldCheck, Truck } from "lucide-react";

type FooterLink = {
  name: string;
  href: string;
};

const shopLinks: FooterLink[] = [
  { name: "All Products", href: "/shop" },
  { name: "Fashion", href: "/shop?category=fashion" },
  { name: "Electronics", href: "/shop?category=electronics" },
  { name: "Home & Living", href: "/shop?category=home-living" },
  { name: "Beauty", href: "/shop?category=beauty" },
];

const customerLinks: FooterLink[] = [
  { name: "My Account", href: "/account" },
  { name: "Shopping Cart", href: "/cart" },
  { name: "My Orders", href: "/account/orders" },
  { name: "Sign In", href: "/login" },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-white">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-12 md:gap-12 md:py-16">
        {/* Store information */}
        <div className="md:col-span-5">
          <Link
            href="/"
            className="inline-flex items-baseline gap-0.5 text-2xl font-semibold tracking-tight text-foreground"
          >
            <span className="font-display text-[28px] font-semibold tracking-[0.06em]">
              EVERYDAY
            </span>
            <span className="text-accent">.</span>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-muted">
            Curated quality essentials across fashion, electronics, beauty and
            modern living. Thoughtfully selected for your everyday experience.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.65} />
              Paystack Verified
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-accent" strokeWidth={1.65} />
              Free Delivery &gt; ₦100k
            </span>
          </div>
        </div>

        {/* Shop links */}
        <div className="md:col-span-3 md:col-start-7">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
            Shop
          </h3>

          <ul className="mt-5 space-y-3.5">
            {shopLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Customer links */}
        <div className="md:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground">
            Customer Care
          </h3>

          <ul className="mt-5 space-y-3.5">
            {customerLinks.map((link) => (
              <li key={link.name}>
                <Link
                  href={link.href}
                  className="text-sm text-muted transition-colors hover:text-accent"
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-border bg-background/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-center sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left">
          <p className="text-xs text-muted">
            © 2026 EVERYDAY. All rights reserved.
          </p>

          <p className="text-xs text-muted">
            Made for your everyday shopping.
          </p>
        </div>
      </div>
    </footer>
  );
}
