"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface CancelOrderButtonProps {
  orderId: string;
}

export function CancelOrderButton({ orderId }: CancelOrderButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this order?")) return;

    setIsPending(true);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to cancel order");
      }

      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setIsPending(false);
    }
  };

  return (
    <div className="space-y-2">
      <button
        onClick={handleCancel}
        disabled={isPending}
        className="w-full btn-secondary text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 py-3 text-xs tracking-widest uppercase disabled:opacity-50"
      >
        {isPending ? "Cancelling..." : "Cancel Order"}
      </button>
      {error && <p className="text-xs text-red-600 text-center">{error}</p>}
    </div>
  );
}
