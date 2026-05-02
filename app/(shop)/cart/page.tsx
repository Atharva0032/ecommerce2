"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { data: session } = useSession();
  const { cart, cartTotal, isLoading, updateQuantity, removeItem } = useCart();
  const router = useRouter();

  if (!session) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl text-ink-950 mb-4">Your Cart</h1>
        <p className="text-ink-500 mb-8">Sign in to view and manage your cart.</p>
        <Link href="/login?callbackUrl=/cart" className="btn-primary px-8 py-3">
          Sign in
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-ink-100" />
          ))}
        </div>
      </div>
    );
  }

  const items = cart?.items ?? [];

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-6">🛒</div>
        <h1 className="font-display text-3xl text-ink-950 mb-4">Your cart is empty</h1>
        <p className="text-ink-500 mb-8">Add some products to get started.</p>
        <Link href="/products" className="btn-primary px-8 py-3">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl text-ink-950 mb-8">Your Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <CartItem
              key={item.id}
              item={item}
              onUpdateQuantity={updateQuantity}
              onRemove={removeItem}
            />
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24">
            <h2 className="font-display text-lg text-ink-950 mb-4">Order Summary</h2>

            <div className="space-y-2 text-sm mb-4">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Shipping</span>
                <span>{cartTotal >= 100 ? "Free" : formatPrice(9.99)}</span>
              </div>
            </div>

            <div className="border-t border-ink-100 pt-4 mb-6">
              <div className="flex justify-between font-semibold text-ink-950">
                <span>Total</span>
                <span>
                  {formatPrice(cartTotal >= 100 ? cartTotal : cartTotal + 9.99)}
                </span>
              </div>
            </div>

            <Link href="/checkout" className="btn-primary w-full py-4 text-sm tracking-widest uppercase text-center block">
              Proceed to Checkout
            </Link>

            <Link
              href="/products"
              className="block text-center text-sm text-ink-500 hover:text-ink-950 transition-colors mt-4"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartItem({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: any;
  onUpdateQuantity: (id: string, qty: number) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
}) {
  const [updating, setUpdating] = useState(false);

  const handleQty = async (qty: number) => {
    setUpdating(true);
    try {
      await onUpdateQuantity(item.id, qty);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="card flex gap-4 p-4">
      <div className="relative w-20 h-20 flex-shrink-0 bg-ink-100 overflow-hidden">
        <Image
          src={item.product.image}
          alt={item.product.name}
          fill
          className="object-cover"
          sizes="80px"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/products/${item.productId}`}
              className="text-sm font-medium text-ink-950 hover:text-accent transition-colors line-clamp-1"
            >
              {item.product.name}
            </Link>
            <p className="text-xs text-ink-400 mt-0.5">{item.product.category}</p>
          </div>
          <button
            onClick={() => onRemove(item.id)}
            className="text-ink-300 hover:text-red-500 transition-colors flex-shrink-0"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleQty(item.quantity - 1)}
              disabled={updating || item.quantity <= 1}
              className="w-7 h-7 border border-ink-200 flex items-center justify-center text-sm text-ink-600 hover:border-ink-950 disabled:opacity-40 transition-colors"
            >
              −
            </button>
            <span className="w-6 text-center text-sm">{item.quantity}</span>
            <button
              onClick={() => handleQty(item.quantity + 1)}
              disabled={updating || item.quantity >= item.product.stock}
              className="w-7 h-7 border border-ink-200 flex items-center justify-center text-sm text-ink-600 hover:border-ink-950 disabled:opacity-40 transition-colors"
            >
              +
            </button>
          </div>
          <span className="text-sm font-semibold text-ink-950">
            {formatPrice(Number(item.product.price) * item.quantity)}
          </span>
        </div>
      </div>
    </div>
  );
}
