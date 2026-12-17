"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  Star,
  Minus,
  Plus,
  Check,
  Truck,
  ShieldCheck,
  Sparkles,
  ImageOff,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";
import { getProductById, ApiError } from "@/lib/api";
import { formatNaira, categoryToSlug } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types/product";

function ProductDetailContent() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const { addItem } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isAdding, setIsAdding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [addedMessage, setAddedMessage] = useState<boolean>(false);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);

  useEffect(() => {
    if (!productId) return;

    let isMounted = true;

    getProductById(productId)
      .then((data) => {
        if (isMounted) {
          setProduct(data);
          setError(null);
          setIsLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error("Failed to fetch product:", err);
          const apiErr = err instanceof ApiError ? err : null;
          setError(
            apiErr?.status === 404
              ? "Product not found"
              : err instanceof Error
              ? err.message
              : "Failed to load product details"
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const stock = product?.stock ?? 0;
  const isOutOfStock = stock <= 0;

  const handleDecrease = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setQuantity((prev) => {
      if (stock > 0 && prev >= stock) return prev;
      return prev + 1;
    });
  };

  const handleAddToCart = async () => {
    if (isOutOfStock || !product || isAdding) return;
    const targetId = product._id || product.id;
    if (!targetId) return;

    setIsAdding(true);
    try {
      await addItem(targetId, quantity);
      setAddedMessage(true);
      setTimeout(() => {
        setAddedMessage(false);
      }, 3500);
    } catch (err: unknown) {
      console.error("Failed to add to cart:", err);
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-6 py-16">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
          <div className="aspect-[4/5] w-full animate-pulse border border-border bg-[#EAE7E0]" />
          <div className="space-y-6 pt-4">
            <div className="h-4 w-24 animate-pulse bg-[#E8E5DF]" />
            <div className="h-10 w-3/4 animate-pulse bg-[#E8E5DF]" />
            <div className="h-6 w-1/3 animate-pulse bg-[#E8E5DF]" />
            <div className="h-24 w-full animate-pulse bg-[#E8E5DF]" />
            <div className="h-12 w-full animate-pulse bg-[#E8E5DF]" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto min-h-screen w-full max-w-7xl px-6 py-24 text-center animate-fade-up">
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          Product Not Found
        </h1>
        <p className="mt-4 text-sm text-muted">
          {error ||
            "The product you are looking for does not exist or has been removed."}
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/shop"
            className="bg-foreground px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent"
          >
            Back to Shop
          </Link>
          <button
            onClick={() => router.back()}
            className="border border-border bg-white px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] transition hover:border-foreground cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </main>
    );
  }

  const categorySlug = categoryToSlug(product.category);

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 md:py-16">
      {/* Breadcrumb Navigation */}
      <nav className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Link href="/" className="transition hover:text-foreground">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link href="/shop" className="transition hover:text-foreground">
          Shop
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <Link
          href={`/shop?category=${categorySlug}`}
          className="transition hover:text-foreground"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
        <span className="max-w-[200px] truncate font-medium text-foreground sm:max-w-none">
          {product.name}
        </span>
      </nav>

      {/* Product Details Section */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left Column: Product Image */}
        <div className="animate-fade-up relative aspect-[4/5] w-full overflow-hidden border border-border bg-[#EAE7E0] shadow-[0_20px_50px_rgba(32,32,32,0.06)]">
          {!imageError ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 50vw"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`object-cover object-center transition-all duration-700 hover:scale-105 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-muted">
              <ImageOff className="mb-3 h-12 w-12 text-muted/60" strokeWidth={1.4} />
              <p className="text-sm font-medium">{product.name}</p>
              <p className="mt-1 text-xs text-muted">Image preview unavailable</p>
            </div>
          )}

          {product.badge && (
            <span className="absolute left-5 top-5 z-10 border border-border bg-white/95 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground backdrop-blur-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Right Column: Product Info & Actions */}
        <div className="animate-fade-up flex flex-col justify-start" style={{ animationDelay: "100ms" }}>
          <Link
            href={`/shop?category=${categorySlug}`}
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent hover:underline"
          >
            {product.category}
          </Link>

          <h1 className="font-display mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            {product.name}
          </h1>

          <div className="mt-5 flex items-center gap-4">
            <p className="text-2xl font-semibold text-foreground">
              {formatNaira(product.price)}
            </p>

            {product.rating !== undefined && product.rating > 0 && (
              <div className="flex items-center gap-1.5 border-l border-border pl-4 text-xs font-medium text-muted">
                <Star className="h-3.5 w-3.5 fill-accent text-accent" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {/* Stock availability */}
          <div className="mt-6 inline-flex w-fit items-center gap-2 border border-border bg-white px-3.5 py-1.5 text-xs font-medium">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                isOutOfStock ? "bg-red-500" : "bg-emerald-600"
              }`}
            />
            <span className={isOutOfStock ? "text-red-700" : "text-emerald-800"}>
              {isOutOfStock
                ? "Out of Stock"
                : `In Stock (${stock} available)`}
            </span>
          </div>

          {/* Description */}
          <div className="mt-8 border-t border-border pt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              About This Piece
            </h3>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">
              {product.description || "No description provided for this product."}
            </p>
          </div>

          {/* Quantity Selector & Add to Cart */}
          <div className="mt-8 space-y-4 border-t border-border pt-8">
            <label className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
              Quantity
            </label>

            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="flex w-full items-center justify-between border border-border bg-white sm:w-fit sm:justify-start">
                <button
                  type="button"
                  onClick={handleDecrease}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="px-4 py-3.5 text-foreground transition hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <span className="min-w-[48px] text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={handleIncrease}
                  disabled={isOutOfStock || (stock > 0 && quantity >= stock)}
                  className="px-4 py-3.5 text-foreground transition hover:bg-background disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || isAdding}
                className="flex flex-1 items-center justify-center gap-2.5 bg-foreground px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-accent disabled:bg-gray-300 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                <span>
                  {isAdding
                    ? "Adding..."
                    : isOutOfStock
                    ? "Out of Stock"
                    : "Add to Cart"}
                </span>
              </button>
            </div>

            {addedMessage && (
              <div className="animate-slide-down mt-3 flex items-center justify-between border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                <span className="inline-flex items-center gap-2">
                  <Check className="h-4 w-4" strokeWidth={2} />
                  Added {quantity} item{quantity > 1 ? "s" : ""} to your cart.
                </span>
                <Link href="/cart" className="font-semibold underline">
                  View Cart
                </Link>
              </div>
            )}
          </div>

          {/* Delivery & Assurance Perks */}
          <div className="mt-10 grid gap-3 border-t border-border pt-6 text-xs text-muted">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-border bg-white text-accent">
                <Truck className="h-4 w-4" strokeWidth={1.65} />
              </span>
              <span>Free shipping on orders above ₦100,000 across Nigeria</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-border bg-white text-accent">
                <ShieldCheck className="h-4 w-4" strokeWidth={1.65} />
              </span>
              <span>100% secure payment verified through Paystack</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center border border-border bg-white text-accent">
                <Sparkles className="h-4 w-4" strokeWidth={1.65} />
              </span>
              <span>Guaranteed authentic &amp; curated quality</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-7xl px-6 py-16">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
            <div className="aspect-[4/5] w-full animate-pulse border border-border bg-[#EAE7E0]" />
            <div className="space-y-6 pt-4">
              <div className="h-4 w-24 animate-pulse bg-[#E8E5DF]" />
              <div className="h-8 w-3/4 animate-pulse bg-[#E8E5DF]" />
              <div className="h-6 w-1/3 animate-pulse bg-[#E8E5DF]" />
            </div>
          </div>
        </main>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
