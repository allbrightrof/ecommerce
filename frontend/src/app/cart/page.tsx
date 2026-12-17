"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  Truck,
  ShieldCheck,
  Award,
  CheckCircle2,
  ImageOff,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatNaira, formatKoboToNaira } from "@/lib/utils";

const FREE_SHIPPING_THRESHOLD_KOBO = 10000000; // ₦100,000 in kobo

export default function CartPage() {
  const {
    items,
    totalAmount,
    itemCount,
    isLoading,
    isUpdating,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const isFreeShipping = totalAmount >= FREE_SHIPPING_THRESHOLD_KOBO;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_KOBO - totalAmount
  );
  const shippingProgress = Math.min(
    100,
    Math.round((totalAmount / FREE_SHIPPING_THRESHOLD_KOBO) * 100)
  );

  const handleImageError = (id: string) => {
    setImageErrors((prev) => ({ ...prev, [id]: true }));
  };

  if (isLoading) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-6 py-16">
        <div className="mb-8 h-10 w-48 animate-pulse bg-[#E8E5DF]" />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 w-full animate-pulse border border-border bg-white"
              />
            ))}
          </div>
          <div className="h-64 w-full animate-pulse border border-border bg-white" />
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="animate-fade-up mx-auto flex min-h-[70vh] w-full max-w-7xl flex-col items-center justify-center px-6 py-20 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center border border-border bg-white text-accent shadow-sm">
          <ShoppingBag className="h-8 w-8" strokeWidth={1.5} />
        </div>

        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
          Your Bag is Empty
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          You haven&apos;t added any pieces yet. Discover curated products across
          fashion, tech, beauty and living.
        </p>

        <Link
          href="/shop"
          className="group mt-8 inline-flex items-center gap-2.5 bg-foreground px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent"
        >
          <span>Explore Shop</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.75}
          />
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 md:py-16">
      {/* Page Title */}
      <div className="animate-fade-up mb-8 flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
            Review Selection
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground md:text-4xl">
            Shopping Bag
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            {itemCount} item{itemCount !== 1 ? "s" : ""} ready for checkout.
          </p>
        </div>

        <Link
          href="/shop"
          className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground transition hover:text-accent"
        >
          <span>Continue Shopping</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.75}
          />
        </Link>
      </div>

      {/* Free Shipping Progress Indicator */}
      <div className="animate-fade-up mb-10 border border-border bg-white p-5">
        <div className="flex items-center justify-between gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-2">
            {isFreeShipping ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-700" strokeWidth={2} />
                <span className="font-semibold text-emerald-800">
                  You qualify for complimentary nationwide shipping.
                </span>
              </>
            ) : (
              <>
                <Truck className="h-4 w-4 text-accent" strokeWidth={1.75} />
                <span>
                  Add{" "}
                  <strong className="text-foreground">
                    {formatKoboToNaira(remainingForFreeShipping)}
                  </strong>{" "}
                  more to unlock{" "}
                  <strong className="text-accent">FREE SHIPPING</strong>
                </span>
              </>
            )}
          </span>
          <span className="text-muted">{shippingProgress}%</span>
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden bg-background">
          <div
            className={`h-full transition-all duration-700 ease-out ${
              isFreeShipping ? "bg-emerald-600" : "bg-accent"
            }`}
            style={{ width: `${shippingProgress}%` }}
          />
        </div>
      </div>

      {/* Main Cart Grid */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-16">
        {/* Left Column: Cart Items */}
        <div className="lg:col-span-2">
          <div className="divide-y divide-border border-y border-border bg-white px-4 sm:px-6">
            {items.map((item) => {
              const product = item.product;
              if (!product) return null;
              const productId = product._id || product.id || "";
              const hasImgError = imageErrors[productId];

              return (
                <div
                  key={productId}
                  className="flex flex-col gap-6 py-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Thumbnail & Info */}
                  <div className="flex items-center gap-5">
                    <Link
                      href={`/products/${productId}`}
                      className="relative h-24 w-20 flex-shrink-0 overflow-hidden border border-border bg-[#EAE7E0]"
                    >
                      {!hasImgError && product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          unoptimized
                          sizes="80px"
                          onError={() => handleImageError(productId)}
                          className="object-cover object-center transition duration-500 hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted">
                          <ImageOff className="h-5 w-5" strokeWidth={1.5} />
                        </div>
                      )}
                    </Link>

                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                        {product.category}
                      </p>
                      <Link href={`/products/${productId}`}>
                        <h2 className="mt-1 text-sm font-semibold text-foreground transition hover:text-accent">
                          {product.name}
                        </h2>
                      </Link>
                      <p className="mt-1 text-xs text-muted">
                        Unit price: {formatNaira(product.price)}
                      </p>
                    </div>
                  </div>

                  {/* Quantity & Subtotal Controls */}
                  <div className="flex items-center justify-between sm:gap-8">
                    <div className="flex items-center border border-border bg-background/50">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(productId, Math.max(1, item.quantity - 1))
                        }
                        disabled={item.quantity <= 1 || isUpdating}
                        className="px-3 py-2 text-foreground transition hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                      <span className="min-w-[36px] text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(productId, item.quantity + 1)
                        }
                        disabled={
                          isUpdating ||
                          (product.stock !== undefined &&
                            product.stock > 0 &&
                            item.quantity >= product.stock)
                        }
                        className="px-3 py-2 text-foreground transition hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">
                        {formatKoboToNaira(item.subtotal)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeItem(productId)}
                        disabled={isUpdating}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted transition hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cart Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Are you sure you want to clear your cart?")) {
                  clearCart();
                }
              }}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-red-700 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.65} />
              <span>Clear Entire Bag</span>
            </button>

            <Link
              href="/shop"
              className="text-xs font-semibold uppercase tracking-wider text-foreground underline underline-offset-4 transition hover:text-accent"
            >
              Add more items
            </Link>
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-1">
          <div className="sticky top-28 border border-border bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-medium tracking-tight text-foreground">
              Order Summary
            </h2>

            <div className="mt-6 space-y-4 border-t border-border pt-6 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span className="font-semibold text-foreground">
                  {formatKoboToNaira(totalAmount)}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted">Estimated Delivery</span>
                <span className="font-medium text-foreground">
                  {isFreeShipping ? (
                    <span className="font-semibold text-emerald-700">FREE</span>
                  ) : (
                    "Calculated at checkout"
                  )}
                </span>
              </div>

              <div className="flex justify-between border-t border-border pt-4 text-base">
                <span className="font-semibold text-foreground">Total</span>
                <span className="font-bold text-foreground">
                  {formatKoboToNaira(totalAmount)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="group mt-8 flex w-full items-center justify-center gap-2.5 bg-foreground py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-accent"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.75}
              />
            </Link>

            {/* Assurance Perks */}
            <div className="mt-8 space-y-3 border-t border-border pt-6 text-xs text-muted">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.65} />
                <span>Secure payment processing via Paystack</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Truck className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.65} />
                <span>Fast and reliable door-to-door delivery</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Award className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.65} />
                <span>100% authentic quality products</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
