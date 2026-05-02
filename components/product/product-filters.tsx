"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";

const CATEGORIES = [
  "All",
  "Electronics",
  "Clothing",
  "Accessories",
  "Footwear",
  "Home",
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name", label: "Name A–Z" },
];

export function ProductFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [category, setCategory] = useState(searchParams.get("category") ?? "");
  const [sort, setSort] = useState(searchParams.get("sort") ?? "newest");

  const updateFilters = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value) params.set(key, value);
        else params.delete(key);
      });
      params.delete("page");
      router.push(`/products?${params.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      updateFilters({ search });
    }, 400);
    return () => clearTimeout(timer);
  }, [search]); // eslint-disable-line

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="label">Search</label>
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            type="text"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
            suppressHydrationWarning
          />
        </div>
      </div>

      {/* Category */}
      <div>
        <label className="label">Category</label>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const value = cat === "All" ? "" : cat;
            const isActive = category === value;
            return (
              <button
                key={cat}
                onClick={() => {
                  setCategory(value);
                  updateFilters({ category: value });
                }}
                className={`px-3 py-1.5 text-xs font-medium tracking-wide border transition-colors ${
                  isActive
                    ? "bg-ink-950 text-white border-ink-950"
                    : "bg-white text-ink-600 border-ink-200 hover:border-ink-950 hover:text-ink-950"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="label">Sort by</label>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            updateFilters({ sort: e.target.value });
          }}
          className="input"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
