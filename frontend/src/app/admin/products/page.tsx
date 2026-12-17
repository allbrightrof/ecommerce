"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Plus, Pencil, Trash2, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useAdmin } from "@/context/AdminContext";
import {
  getProducts,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  ApiError,
} from "@/lib/api";
import { formatNaira } from "@/lib/utils";
import type { Product } from "@/types/product";

type ProductFormData = {
  name: string;
  description: string;
  price: string; // string for form input; parsed to number on submit
  image: string;
  category: string;
  stock: string;
};

const EMPTY_FORM: ProductFormData = {
  name: "",
  description: "",
  price: "",
  image: "",
  category: "",
  stock: "",
};

// ─── Product Form Modal ────────────────────────────────────────────────────────
function ProductFormModal({
  mode,
  initialData,
  onClose,
  onSaved,
  adminToken,
}: {
  mode: "create" | "edit";
  initialData?: Product;
  onClose: () => void;
  onSaved: (product: Product) => void;
  adminToken: string;
}) {
  const [form, setForm] = useState<ProductFormData>(
    initialData
      ? {
          name: initialData.name,
          description: initialData.description ?? "",
          price: String(Number(initialData.price)),
          image: initialData.image,
          category: initialData.category,
          stock: String(initialData.stock ?? 0),
        }
      : EMPTY_FORM
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    const priceNum = parseFloat(form.price);
    const stockNum = parseInt(form.stock, 10);

    if (isNaN(priceNum) || priceNum <= 0) {
      setError("Price must be a positive number.");
      setIsLoading(false);
      return;
    }
    if (isNaN(stockNum) || stockNum < 0) {
      setError("Stock must be a non-negative integer.");
      setIsLoading(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: priceNum,
      image: form.image.trim(),
      category: form.category.trim(),
      stock: stockNum,
    };

    const request =
      mode === "create"
        ? createProductApi(payload, adminToken)
        : updateProductApi(initialData!._id ?? initialData!.id!, payload, adminToken);

    request
      .then((product) => {
        onSaved(product);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("An error occurred. Please try again.");
        }
      })
      .finally(() => {
        setIsLoading(false);
      });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
      <div className="animate-scale-in max-h-[90vh] w-full max-w-lg overflow-y-auto border border-border bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="font-display text-xl font-medium text-foreground">
            {mode === "create" ? "Add New Product" : "Edit Product"}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="text-muted transition hover:text-foreground cursor-pointer"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div
              className="px-4 py-3 rounded-sm text-sm border"
              style={{ background: "#FFF5F5", borderColor: "#E8E5DF", color: "#202020" }}
            >
              {error}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
              Name *
            </label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none"
              style={{ borderColor: "#E8E5DF", color: "#202020" }}
              placeholder="Product name"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
              Description *
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none resize-none"
              style={{ borderColor: "#E8E5DF", color: "#202020" }}
              placeholder="Product description"
            />
          </div>

          {/* Price & Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
                Price (₦) *
              </label>
              <input
                name="price"
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                required
                className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none"
                style={{ borderColor: "#E8E5DF", color: "#202020" }}
                placeholder="e.g. 85000"
              />
            </div>
            <div>
              <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
                Stock *
              </label>
              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={handleChange}
                required
                className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none"
                style={{ borderColor: "#E8E5DF", color: "#202020" }}
                placeholder="e.g. 10"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
              Category *
            </label>
            <input
              name="category"
              value={form.category}
              onChange={handleChange}
              required
              className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none"
              style={{ borderColor: "#E8E5DF", color: "#202020" }}
              placeholder="e.g. Shoes, Bags, Home…"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs tracking-widest uppercase mb-1.5" style={{ color: "#777777" }}>
              Image URL *
            </label>
            <input
              name="image"
              value={form.image}
              onChange={handleChange}
              required
              type="url"
              className="w-full px-3 py-2.5 text-sm border rounded-sm outline-none"
              style={{ borderColor: "#E8E5DF", color: "#202020" }}
              placeholder="https://…"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm border rounded-sm transition-colors hover:bg-gray-50"
              style={{ borderColor: "#E8E5DF", color: "#202020" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 py-2.5 text-sm font-medium text-white rounded-sm transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ background: "#B58B5A" }}
            >
              {isLoading
                ? mode === "create"
                  ? "Adding…"
                  : "Saving…"
                : mode === "create"
                ? "Add Product"
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteConfirmModal({
  product,
  onClose,
  onDeleted,
  adminToken,
}: {
  product: Product;
  onClose: () => void;
  onDeleted: (id: string) => void;
  adminToken: string;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  function handleDelete() {
    setIsLoading(true);
    setError("");
    const id = product._id ?? product.id ?? "";
    deleteProductApi(id, adminToken)
      .then(() => {
        onDeleted(id);
      })
      .catch((err: unknown) => {
        if (err instanceof ApiError) {
          setError(err.message);
        } else {
          setError("Failed to delete product.");
        }
        setIsLoading(false);
      });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: "rgba(0,0,0,0.4)" }}>
      <div
        className="w-full max-w-sm rounded-sm border p-6"
        style={{ background: "#FFFFFF", borderColor: "#E8E5DF" }}
      >
        <h2 className="text-sm font-semibold mb-2" style={{ color: "#202020" }}>
          Delete Product?
        </h2>
        <p className="text-sm mb-4" style={{ color: "#777777" }}>
          Are you sure you want to delete <strong style={{ color: "#202020" }}>{product.name}</strong>?
          This action cannot be undone.
        </p>
        {error && (
          <p className="text-xs mb-3" style={{ color: "#EF4444" }}>{error}</p>
        )}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-sm border rounded-sm hover:bg-gray-50"
            style={{ borderColor: "#E8E5DF", color: "#202020" }}
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="flex-1 py-2.5 text-sm font-medium text-white rounded-sm disabled:opacity-50"
            style={{ background: "#EF4444" }}
          >
            {isLoading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminProductsPage() {
  const { adminToken } = useAdmin();

  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const LIMIT = 20;

  const [createModal, setCreateModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  useEffect(() => {
    Promise.resolve().then(() => {
      setIsLoading(true);
    });
    getProducts({ page, limit: LIMIT })
      .then((res) => {
        setProducts(res.products);
        setTotalProducts(res.totalProducts);
        setTotalPages(res.totalPages);
      })
      .catch(() => setError("Failed to load products."))
      .finally(() => setIsLoading(false));
  }, [page]);

  function handleProductSaved(saved: Product) {
    if (createModal) {
      // Prepend to list
      setProducts((prev) => [saved, ...prev]);
      setTotalProducts((n) => n + 1);
      setCreateModal(false);
    } else if (editProduct) {
      setProducts((prev) =>
        prev.map((p) =>
          (p._id ?? p.id) === (saved._id ?? saved.id) ? saved : p
        )
      );
      setEditProduct(null);
    }
  }

  function handleProductDeleted(id: string) {
    setProducts((prev) => prev.filter((p) => (p._id ?? p.id) !== id));
    setTotalProducts((n) => Math.max(0, n - 1));
    setDeleteProduct(null);
  }

  return (
    <div className="animate-fade-up p-6 sm:p-8 lg:p-10">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent">
            Catalogue
          </p>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
            Products
          </h1>
          <p className="mt-0.5 text-xs text-muted">{totalProducts} total</p>
        </div>
        <button
          onClick={() => setCreateModal(true)}
          className="inline-flex items-center gap-2 bg-foreground px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-accent cursor-pointer"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden border border-border bg-white">
        {isLoading ? (
          <div className="flex justify-center p-10">
            <Loader2 className="h-7 w-7 animate-spin text-accent" strokeWidth={1.75} />
          </div>
        ) : error ? (
          <p className="p-8 text-sm text-center" style={{ color: "#777777" }}>{error}</p>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm mb-4" style={{ color: "#777777" }}>No products yet.</p>
            <button
              onClick={() => setCreateModal(true)}
              className="px-5 py-2.5 text-sm font-medium text-white rounded-sm"
              style={{ background: "#B58B5A" }}
            >
              Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid #E8E5DF" }}>
                  {["", "Name", "Category", "Price", "Stock", ""].map((h, i) => (
                    <th
                      key={i}
                      className="px-5 py-3 text-left text-xs tracking-widest uppercase font-medium"
                      style={{ color: "#777777" }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr
                    key={product._id ?? product.id}
                    className="hover:bg-gray-50 transition-colors"
                    style={{ borderBottom: "1px solid #E8E5DF" }}
                  >
                    {/* Thumbnail */}
                    <td className="px-5 py-3 w-14">
                      <div className="w-10 h-10 rounded-sm overflow-hidden border relative" style={{ borderColor: "#E8E5DF" }}>
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-full h-full" style={{ background: "#F7F6F2" }} />
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium max-w-xs truncate" style={{ color: "#202020" }}>
                        {product.name}
                      </p>
                    </td>
                    <td className="px-5 py-3 capitalize" style={{ color: "#777777" }}>
                      {product.category}
                    </td>
                    <td className="px-5 py-3" style={{ color: "#202020" }}>
                      {formatNaira(product.price)}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="text-sm"
                        style={{ color: (product.stock ?? 0) > 0 ? "#202020" : "#EF4444" }}
                      >
                        {product.stock ?? 0}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => setEditProduct(product)}
                          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-accent hover:text-foreground cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => setDeleteProduct(product)}
                          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs" style={{ color: "#777777" }}>
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Prev</span>
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-1 border border-border bg-white px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-foreground disabled:opacity-40 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {createModal && adminToken && (
        <ProductFormModal
          mode="create"
          onClose={() => setCreateModal(false)}
          onSaved={handleProductSaved}
          adminToken={adminToken}
        />
      )}
      {editProduct && adminToken && (
        <ProductFormModal
          mode="edit"
          initialData={editProduct}
          onClose={() => setEditProduct(null)}
          onSaved={handleProductSaved}
          adminToken={adminToken}
        />
      )}
      {deleteProduct && adminToken && (
        <DeleteConfirmModal
          product={deleteProduct}
          onClose={() => setDeleteProduct(null)}
          onDeleted={handleProductDeleted}
          adminToken={adminToken}
        />
      )}
    </div>
  );
}
