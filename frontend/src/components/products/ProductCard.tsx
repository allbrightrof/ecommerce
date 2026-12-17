"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Check, Eye } from "lucide-react";
import type { Product } from "@/types/product";
import { formatNaira } from "@/lib/utils";
import { useCart } from "@/context/CartContext";

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [added, setAdded] = useState<boolean>(false);

  const productId = product._id || product.id || "";
  const formattedPrice = formatNaira(product.price);
  const outOfStock = product.stock !== undefined && product.stock <= 0;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!productId || isAdding || outOfStock) return;

    setIsAdding(true);
    try {
      await addItem(productId, 1);
      setAdded(true);
      setTimeout(() => {
        setAdded(false);
      }, 2000);
    } catch (err: unknown) {
      console.error("Quick add failed:", err);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="group flex flex-col justify-between">
      <div>
        {/* Product Image */}
        <Link
          href={`/products/${productId}`}
          className="relative block aspect-[4/5] overflow-hidden border border-border bg-[#EAE7E0] transition-shadow duration-500 group-hover:shadow-[0_16px_40px_rgba(32,32,32,0.08)]"
        >
          <div
            className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-107"
            style={{
              backgroundImage: `url('${product.image}')`,
            }}
          />

          <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10" />

          {product.badge && (
            <span className="absolute left-3.5 top-3.5 z-10 border border-border/80 bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-foreground backdrop-blur-sm">
              {product.badge}
            </span>
          )}

          {outOfStock && (
            <span className="absolute right-3.5 top-3.5 z-10 bg-foreground/90 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              Sold Out
            </span>
          )}

          {/* Sliding Action Overlay (Desktop hover) */}
          <div className="hidden lg:flex absolute bottom-3 left-3 right-3 z-10 gap-2 translate-y-3 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100">
            <span className="flex flex-1 items-center justify-center gap-1.5 border border-white/60 bg-white/95 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground backdrop-blur-md transition-colors hover:bg-foreground hover:text-white">
              <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>View</span>
            </span>

            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={isAdding || outOfStock}
              className="flex flex-1 items-center justify-center gap-1.5 bg-foreground py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-accent disabled:opacity-50 cursor-pointer"
            >
              {added ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                  <span>Added</span>
                </>
              ) : isAdding ? (
                <span>Adding...</span>
              ) : outOfStock ? (
                <span>Unavailable</span>
              ) : (
                <>
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                  <span>Add</span>
                </>
              )}
            </button>
          </div>
        </Link>

        {/* Product Information */}
        <div className="pt-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
              {product.category}
            </p>
          </div>

          <Link href={`/products/${productId}`}>
            <h3 className="mt-1.5 text-sm font-medium text-foreground transition-colors group-hover:text-accent line-clamp-1">
              {product.name}
            </h3>
          </Link>

          <p className="mt-1.5 text-sm font-semibold text-foreground">
            {formattedPrice}
          </p>
        </div>
      </div>

      {/* Mobile & Tablet Touch Quick-Add Button */}
      <button
        type="button"
        onClick={handleQuickAdd}
        disabled={isAdding || outOfStock}
        className="mt-3 flex w-full items-center justify-center gap-1.5 border border-border bg-white py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground transition active:scale-[0.98] hover:border-foreground hover:bg-foreground hover:text-white disabled:opacity-50 lg:hidden cursor-pointer"
      >
        {added ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2.2} />
            <span>Added</span>
          </>
        ) : isAdding ? (
          <span>Adding...</span>
        ) : outOfStock ? (
          <span>Unavailable</span>
        ) : (
          <>
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Add to Bag</span>
          </>
        )}
      </button>
    </div>
  );
}
