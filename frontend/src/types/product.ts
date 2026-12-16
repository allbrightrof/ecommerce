export interface Product {
  _id?: string;
  id?: string;
  name: string;
  description?: string;
  category: string;
  price: number | string;
  image: string;
  stock?: number;
  rating?: number;
  badge?: string;
  user_id?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductsResponse {
  products: Product[];
  totalProducts: number;
  totalPages: number;
  currentPage: number;
}

export interface ProductQueryParams {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "price_low" | "price_high" | "rating_high";
  page?: number;
  limit?: number;
}
