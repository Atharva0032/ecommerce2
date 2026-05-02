"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { ProductWithDetails } from "@/types";

interface AddToCartButtonProps {
  product: ProductWithDetails;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { data: session } = useSession();
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const handleAdd = async () => {
    if (!session) {
      router.push(`/login?callbackUrl=/products/${product.id}`);
      return;
    }
    try {
      setAdding(true);
      setError("");
      await addItem(product.id, quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to add to cart");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Quantity selector */}
      <div>
        <label className="label">Quantity</label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="w-9 h-9 border border-ink-200 flex items-center justify-center text-ink-600 hover:border-ink-950 transition-colors"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-medium">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            disabled={quantity >= product.stock}
            className="w-9 h-9 border border-ink-200 flex items-center justify-center text-ink-600 hover:border-ink-950 transition-colors disabled:opacity-40"
          >
            +
          </button>
        </div>
      </div>

      {/* Add button */}
      <button
        onClick={handleAdd}
        disabled={product.stock === 0 || adding}
        className="btn-primary w-full py-4 text-sm tracking-widest uppercase"
      >
        {adding
          ? "Adding to cart…"
          : added
            ? "Added to cart ✓"
            : product.stock === 0
              ? "Out of stock"
              : "Add to cart"}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
