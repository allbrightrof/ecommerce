"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types/product";
import { getProducts } from "@/lib/api";
import ProductCard from "./ProductCard";
import Reveal from "@/components/ui/Reveal";

const fallbackNewProducts: Product[] = [
  {
    id: "product-5",
    name: "Modern Leather Handbag",
    category: "Fashion",
    price: 95000,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=85",
    badge: "New Arrival",
  },
  {
    id: "product-6",
    name: "Smart Wireless Speaker",
    category: "Electronics",
    price: 68000,
    image:
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=85",
    badge: "New Arrival",
  },
  {
    id: "product-7",
    name: "Luxury Home Lamp",
    category: "Home & Living",
    price: 42000,
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=85",
    badge: "New Arrival",
  },
  {
    id: "product-8",
    name: "Everyday Skincare Essentials",
    category: "Beauty",
    price: 38000,
    image:
      "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=800&q=85",
    badge: "New Arrival",
  },
];

export default function NewArrivals() {
  const [products, setProducts] = useState<Product[]>(fallbackNewProducts);

  useEffect(() => {
    let active = true;
    getProducts({ sort: "newest", limit: 4, page: 1 })
      .then((res) => {
        if (active && res.products && res.products.length > 0) {
          setProducts(
            res.products.slice(0, 4).map((p) => ({
              ...p,
              badge: p.badge || "New Arrival",
            }))
          );
        }
      })
      .catch(() => {
        // Keep curated fallback silently if backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-white py-14 sm:py-20 border-b border-border">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                Just Landed
              </p>

              <h2 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
                New Arrivals
              </h2>

              <p className="mt-2.5 text-sm text-muted">
                Fresh finds and the latest additions to our edit.
              </p>
            </div>

            <Link
              href="/shop?sort=newest"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              <span>Discover new products</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {products.map((product, idx) => (
            <Reveal key={product._id || product.id || idx} delayMs={idx * 80}>
              <ProductCard product={product} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
