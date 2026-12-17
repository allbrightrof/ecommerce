"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/types/product";
import { getProducts } from "@/lib/api";
import ProductCard from "./ProductCard";
import Reveal from "@/components/ui/Reveal";

const fallbackProducts: Product[] = [
  {
    id: "product-1",
    name: "Classic Everyday Sneakers",
    category: "Fashion",
    price: 45000,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=85",
    badge: "Bestseller",
  },
  {
    id: "product-2",
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 85000,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=85",
    badge: "Popular",
  },
  {
    id: "product-3",
    name: "Minimalist Wristwatch",
    category: "Accessories",
    price: 65000,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=85",
  },
  {
    id: "product-4",
    name: "Premium Skincare Set",
    category: "Beauty",
    price: 32000,
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&q=85",
    badge: "New",
  },
];

export default function FeaturedProducts() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);

  useEffect(() => {
    let active = true;
    getProducts({ limit: 4, page: 1 })
      .then((res) => {
        if (active && res.products && res.products.length > 0) {
          setProducts(res.products.slice(0, 4));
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
    <section className="bg-background py-14 sm:py-20 border-b border-border">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
                Handpicked For You
              </p>

              <h2 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
                Featured Products
              </h2>

              <p className="mt-2.5 text-sm text-muted">
                Signature pieces loved across our collection.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition-colors hover:text-accent"
            >
              <span>View all products</span>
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
