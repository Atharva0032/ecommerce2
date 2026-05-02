"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const { cart, cartTotal, isLoading, refreshCart } = useCart();
  const router = useRouter();
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/checkout");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated" && !isLoading && cart && cart.items.length === 0) {
      router.push("/cart");
    }
  }, [status, isLoading, cart, router]);

  if (status === "loading" || isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20">
        <div className="animate-pulse space-y-4">
          {[1, 2].map((i) => <div key={i} className="h-32 bg-ink-100" />)}
        </div>
      </div>
    );
  }

  if (!session || !cart || cart.items.length === 0) {
    return null;
  }

  const items = cart.items;

  const shipping = cartTotal >= 100 ? 0 : 9.99;
  const total = cartTotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, notes }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Checkout failed");
      }

      const order = await res.json();
      await refreshCart();
      router.push(`/orders/${order.id}?success=true`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl text-ink-950 mb-8">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="card p-6">
              <h2 className="font-display text-lg text-ink-950 mb-4">
                Shipping Information
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input
                    type="text"
                    className="input"
                    value={session.user.name ?? ""}
                    readOnly
                    disabled
                  />
                </div>
                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    className="input"
                    value={session.user.email ?? ""}
                    readOnly
                    disabled
                  />
                </div>
                <div>
                  <label className="label">Shipping Address *</label>
                  <textarea
                    className="input resize-none h-24"
                    placeholder="123 Main St, City, State, ZIP, Country"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    minLength={10}
                  />
                </div>
                <div>
                  <label className="label">Order Notes (optional)</label>
                  <textarea
                    className="input resize-none h-16"
                    placeholder="Any special instructions?"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Mock payment notice */}
            <div className="card p-6 bg-amber-50 border-amber-200">
              <div className="flex items-start gap-3">
                <span className="text-amber-600 mt-0.5">ℹ️</span>
                <div>
                  <p className="text-sm font-medium text-amber-800">Demo Mode</p>
                  <p className="text-xs text-amber-700 mt-1">
                    This is a mock checkout. No real payment is processed.
                    Click &quot;Place Order&quot; to simulate a completed purchase.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full py-4 text-sm tracking-widest uppercase"
            >
              {submitting ? "Placing order…" : `Place Order — ${formatPrice(total)}`}
            </button>

            <Link
              href="/cart"
              className="block text-center text-sm text-ink-500 hover:text-ink-950 transition-colors"
            >
              ← Back to cart
            </Link>
          </form>
        </div>

        {/* Order summary */}
        <div>
          <div className="card p-6">
            <h2 className="font-display text-lg text-ink-950 mb-4">Order Summary</h2>
            <div className="space-y-3 mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 flex-shrink-0 bg-ink-100 overflow-hidden">
                    <Image
                      src={item.product.image}
                      alt={item.product.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-ink-950 text-white text-[10px] flex items-center justify-center font-bold">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-ink-950 line-clamp-1">{item.product.name}</p>
                  </div>
                  <span className="text-sm font-medium text-ink-950">
                    {formatPrice(Number(item.product.price) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-t border-ink-100 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-semibold text-ink-950 pt-2 border-t border-ink-100">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
