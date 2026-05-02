"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";
import { ProductWithDetails } from "@/types";

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const { data: session } = useSession();
  const { addItem } = useCart();
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!session) {
      router.push("/login?callbackUrl=/products");
      return;
    }
    try {
      setAdding(true);
      await addItem(product.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch {
      // silent fail — product page shows error
    } finally {
      setAdding(false);
    }
  };

  return (
    <Link href={`/products/${product.id}`} className="group block">
      <div className="card overflow-hidden transition-shadow hover:shadow-md">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-ink-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="text-xs font-medium tracking-wider uppercase text-ink-500 bg-white px-3 py-1 border border-ink-200">
                Out of stock
              </span>
            </div>
          )}
          {product.featured && (
            <span className="absolute top-3 left-3 bg-accent text-white text-[10px] font-medium tracking-wider uppercase px-2 py-1">
              Featured
            </span>
          )}
        </div>

        {/* Info */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-sm font-medium text-ink-950 leading-snug line-clamp-1 group-hover:text-accent transition-colors">
              {product.name}
            </h3>
          </div>
          <p className="text-xs text-ink-400 mb-3 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-ink-950">
              {formatPrice(product.price)}
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || adding}
              className="text-xs font-medium tracking-wide px-3 py-1.5 bg-ink-950 text-white hover:bg-ink-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {adding ? "Adding…" : added ? "Added ✓" : "Add to cart"}
            </button>
          </div>
          <p className="text-xs text-ink-400 mt-2">{product.category}</p>
        </div>
      </div>
    </Link>
  );
}
