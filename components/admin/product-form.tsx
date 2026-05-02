"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface ProductFormProps {
  product?: {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    stock: number;
    category: string;
    featured: boolean;
  };
}

const CATEGORIES = ["Electronics", "Clothing", "Accessories", "Footwear", "Home", "Other"];

export function ProductForm({ product }: ProductFormProps) {
  const router = useRouter();
  const isEditing = !!product;

  const [form, setForm] = useState({
    name: product?.name ?? "",
    description: product?.description ?? "",
    price: product?.price?.toString() ?? "",
    image: product?.image ?? "",
    stock: product?.stock?.toString() ?? "",
    category: product?.category ?? CATEGORIES[0],
    featured: product?.featured ?? false,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      image: form.image,
      stock: parseInt(form.stock),
      category: form.category,
      featured: form.featured,
    };

    try {
      const url = isEditing ? `/api/products/${product.id}` : "/api/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to save product");
      }

      router.push("/admin/products");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="card p-6 space-y-5">
        {/* Name */}
        <div>
          <label className="label">Product Name *</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Merino Wool Sweater"
            value={form.name}
            onChange={set("name")}
            required
            minLength={2}
            suppressHydrationWarning
          />
        </div>

        {/* Description */}
        <div>
          <label className="label">Description *</label>
          <textarea
            className="input resize-none h-28"
            placeholder="Describe the product in detail…"
            value={form.description}
            onChange={set("description")}
            required
            minLength={10}
            suppressHydrationWarning
          />
        </div>

        {/* Price + Stock */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Price (USD) *</label>
            <input
              type="number"
              className="input"
              placeholder="0.00"
              step="0.01"
              min="0"
              value={form.price}
              onChange={set("price")}
              required
              suppressHydrationWarning
            />
          </div>
          <div>
            <label className="label">Stock *</label>
            <input
              type="number"
              className="input"
              placeholder="0"
              min="0"
              step="1"
              value={form.stock}
              onChange={set("stock")}
              required
              suppressHydrationWarning
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label">Category *</label>
          <select
            className="input"
            value={form.category}
            onChange={set("category")}
            required
            suppressHydrationWarning
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Image URL */}
        <div>
          <label className="label">Image URL *</label>
          <input
            type="url"
            className="input"
            placeholder="https://example.com/image.jpg"
            value={form.image}
            onChange={set("image")}
            required
            suppressHydrationWarning
          />
          {form.image && (
            <div className="mt-2 relative w-24 h-24 bg-ink-100 overflow-hidden">
              <img
                src={form.image}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        {/* Featured toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            role="switch"
            aria-checked={form.featured}
            onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}
            className={`relative w-10 h-5 transition-colors ${
              form.featured ? "bg-ink-950" : "bg-ink-200"
            }`}
          >
            <span
              className={`absolute top-0.5 w-4 h-4 bg-white transition-transform ${
                form.featured ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
          <label className="text-sm text-ink-700 cursor-pointer" onClick={() => setForm((f) => ({ ...f, featured: !f.featured }))}>
            Featured product
          </label>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="btn-primary py-3 px-8 text-sm tracking-widest uppercase"
        >
          {loading ? "Saving…" : isEditing ? "Update Product" : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
