"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  PackageSearch,
} from "lucide-react";
import type { Product, ProductsResponse } from "@/types/product";
import ProductCard from "@/components/products/ProductCard";
import { getProducts } from "@/lib/api";
import { normalizeCategorySlug, STORE_CATEGORIES } from "@/lib/utils";

type SortOption = "default" | "price_low" | "price_high" | "newest";

function ShopContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const categoryParam = searchParams.get("category");
  const selectedCategory = normalizeCategorySlug(categoryParam);
  const searchParam = searchParams.get("search") || "";
  const sortOption = (searchParams.get("sort") as SortOption) || "default";
  const currentPage = parseInt(searchParams.get("page") || "1", 10) || 1;

  const [userQuery, setUserQuery] = useState<string | null>(null);
  const searchInput = userQuery !== null ? userQuery : searchParam;

  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [availableCategories, setAvailableCategories] = useState<string[]>([
    ...STORE_CATEGORIES,
  ]);

  const updateQueryParams = useCallback(
    (updates: {
      category?: string;
      search?: string;
      sort?: string;
      page?: number;
    }) => {
      const params = new URLSearchParams(searchParams.toString());

      if (updates.category !== undefined) {
        if (updates.category === "All") {
          params.delete("category");
        } else {
          params.set(
            "category",
            updates.category.toLowerCase().replace(/\s+/g, "-")
          );
        }
      }

      if (updates.search !== undefined) {
        if (!updates.search.trim()) {
          params.delete("search");
        } else {
          params.set("search", updates.search.trim());
        }
      }

      if (updates.sort !== undefined) {
        if (updates.sort === "default") {
          params.delete("sort");
        } else {
          params.set("sort", updates.sort);
        }
      }

      if (updates.page !== undefined) {
        if (updates.page <= 1) {
          params.delete("page");
        } else {
          params.set("page", updates.page.toString());
        }
      }

      const queryString = params.toString();
      router.push(`${pathname}${queryString ? `?${queryString}` : ""}`, {
        scroll: false,
      });
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    if (userQuery === null) return;
    const timer = setTimeout(() => {
      updateQueryParams({ search: userQuery, page: 1 });
    }, 400);

    return () => clearTimeout(timer);
  }, [userQuery, updateQueryParams]);

  useEffect(() => {
    let isMounted = true;

    getProducts({
      category: selectedCategory !== "All" ? selectedCategory : undefined,
      search: searchParam.trim() || undefined,
      sort: sortOption !== "default" ? sortOption : undefined,
      page: currentPage,
      limit: 12,
    })
      .then((response: ProductsResponse) => {
        if (isMounted) {
          setProducts(response.products || []);
          setTotalProducts(response.totalProducts || 0);
          setTotalPages(response.totalPages || 1);
          setError(null);
          setIsLoading(false);

          if (response.products && response.products.length > 0) {
            const backendCats = response.products
              .map((p) => p.category)
              .filter(Boolean);
            setAvailableCategories((prev) => {
              const set = new Set([...prev, ...backendCats]);
              return Array.from(set);
            });
          }
        }
      })
      .catch((err: unknown) => {
        if (isMounted) {
          console.error("Failed to load products:", err);
          setError(
            err instanceof Error
              ? err.message
              : "Unable to fetch products. Please check connection."
          );
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory, searchParam, sortOption, currentPage]);

  const handleCategoryClick = (category: string) => {
    setIsLoading(true);
    updateQueryParams({ category, page: 1 });
  };

  const handleSortChange = (newSort: SortOption) => {
    setIsLoading(true);
    updateQueryParams({ sort: newSort, page: 1 });
  };

  const handleResetFilters = () => {
    setIsLoading(true);
    setUserQuery("");
    router.push(pathname, { scroll: false });
  };

  const hasActiveFilters =
    selectedCategory !== "All" ||
    searchParam.trim().length > 0 ||
    sortOption !== "default";

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 md:py-16">
      {/* Page heading */}
      <div className="animate-fade-up mb-8 border-b border-border pb-8 sm:mb-10 sm:pb-10">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">
          Curated Catalogue
        </p>

        <h1 className="font-display text-4xl font-medium tracking-tight text-foreground md:text-5xl">
          {selectedCategory === "All" ? "Shop All Products" : selectedCategory}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
          Discover thoughtfully selected pieces across fashion, electronics,
          home and beauty.
        </p>
      </div>

      {/* Search and Category Filters */}
      <div className="mb-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.75}
            />
            <input
              type="text"
              placeholder="Search products..."
              value={searchInput}
              onChange={(e) => setUserQuery(e.target.value)}
              className="w-full border border-border bg-white py-3.5 pl-11 pr-10 text-sm text-foreground outline-none transition focus:border-foreground"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setUserQuery("");
                  updateQueryParams({ search: "", page: 1 });
                }}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="flex w-full items-center gap-3 sm:w-auto">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
            <label htmlFor="sort" className="text-xs font-medium uppercase tracking-wider text-muted">
              Sort
            </label>
            <select
              id="sort"
              value={sortOption}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="w-full border border-border bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-foreground sm:w-auto cursor-pointer"
            >
              <option value="default">Featured</option>
              <option value="price_low">Price: Low to High</option>
              <option value="price_high">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {availableCategories.map((category) => {
            const isSelected =
              selectedCategory.toLowerCase() === category.toLowerCase();
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryClick(category)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 sm:px-4 sm:py-2.5 cursor-pointer ${
                  isSelected
                    ? "bg-foreground text-white shadow-sm"
                    : "border border-border bg-white text-foreground hover:border-foreground"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls & Counts Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">
          {isLoading
            ? "Loading products..."
            : `Showing ${products.length} of ${totalProducts} product${
                totalProducts === 1 ? "" : "s"
              }`}
        </p>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent hover:text-foreground transition cursor-pointer"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      {/* Error state */}
      {error && (
        <div className="mb-10 border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm text-red-800">{error}</p>
          <button
            onClick={() => {
              setIsLoading(true);
              updateQueryParams({ page: currentPage });
            }}
            className="mt-4 border border-red-800 bg-white px-5 py-2 text-xs font-semibold uppercase tracking-wider text-red-800 transition hover:bg-red-800 hover:text-white cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="animate-pulse">
              <div className="aspect-[4/5] w-full border border-border bg-[#EAE7E0]" />
              <div className="pt-4 space-y-2.5">
                <div className="h-3 w-1/3 bg-[#E8E5DF]" />
                <div className="h-4 w-3/4 bg-[#E8E5DF]" />
                <div className="h-4 w-1/2 bg-[#E8E5DF]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product grid */}
      {!isLoading && products.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 md:gap-x-6">
            {products.map((product, idx) => {
              const key = product._id || product.id || product.name;
              return (
                <div
                  key={key}
                  className="animate-fade-up"
                  style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                >
                  <ProductCard product={product} />
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-16 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => {
                  const p = Math.max(currentPage - 1, 1);
                  setIsLoading(true);
                  updateQueryParams({ page: p });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 border border-border bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
                <span>Previous</span>
              </button>

              <span className="px-4 text-xs font-medium uppercase tracking-wider text-muted">
                Page {currentPage} of {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => {
                  const p = Math.min(currentPage + 1, totalPages);
                  setIsLoading(true);
                  updateQueryParams({ page: p });
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-1.5 border border-border bg-white px-5 py-3 text-xs font-semibold uppercase tracking-wider transition hover:border-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          )}
        </>
      )}

      {/* Empty state */}
      {!isLoading && !error && products.length === 0 && (
        <div className="border border-border bg-white px-6 py-20 text-center animate-fade-up">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center border border-border bg-background text-accent">
            <PackageSearch className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <p className="font-display text-2xl font-medium text-foreground">
            No products found
          </p>
          <p className="mt-2 text-sm text-muted">
            We couldn&apos;t find any products matching your current filters.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-6 bg-foreground px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      )}
    </main>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto min-h-screen w-full max-w-7xl px-6 py-16">
          <div className="mb-6 h-10 w-48 animate-pulse bg-[#E8E5DF]" />
          <div className="h-6 w-96 animate-pulse bg-[#E8E5DF]" />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
