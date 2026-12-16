/**
 * Format a Naira amount (e.g. 45000 -> ₦45,000)
 */
export function formatNaira(amount: number | string | undefined | null): string {
  if (amount === undefined || amount === null) return "₦0";
  const numeric = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(numeric)) return "₦0";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(numeric);
}

/**
 * Format kobo to Naira (e.g. 4500000 kobo -> ₦45,000)
 */
export function formatKoboToNaira(kobo: number | undefined | null): string {
  if (kobo === undefined || kobo === null) return "₦0";
  return formatNaira(kobo / 100);
}

/**
 * Standard category definitions across the store
 */
export const STORE_CATEGORIES = [
  "All",
  "Fashion",
  "Electronics",
  "Home & Living",
  "Beauty",
  "Accessories",
] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number];

const CATEGORY_SLUG_MAP: Record<string, string> = {
  fashion: "Fashion",
  electronics: "Electronics",
  "home-living": "Home & Living",
  beauty: "Beauty",
  accessories: "Accessories",
};

const CATEGORY_TO_SLUG_MAP: Record<string, string> = {
  Fashion: "fashion",
  Electronics: "electronics",
  "Home & Living": "home-living",
  Beauty: "beauty",
  Accessories: "accessories",
};

export function normalizeCategorySlug(param: string | null): string {
  if (!param) return "All";
  const decoded = decodeURIComponent(param).trim();
  const lower = decoded.toLowerCase();
  if (CATEGORY_SLUG_MAP[lower]) {
    return CATEGORY_SLUG_MAP[lower];
  }
  // Try case-insensitive matching against STORE_CATEGORIES
  const match = STORE_CATEGORIES.find(
    (c) => c.toLowerCase() === lower
  );
  if (match) return match;

  // Title-case single words or phrases (e.g. "shoes" -> "Shoes")
  return decoded.replace(/\b\w/g, (char) => char.toUpperCase());
}

export function categoryToSlug(category: string): string {
  return CATEGORY_TO_SLUG_MAP[category] || category.toLowerCase().replace(/\s+/g, "-");
}
