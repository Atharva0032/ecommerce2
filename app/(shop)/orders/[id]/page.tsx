import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, getOrderStatusColor } from "@/lib/utils";
import { CancelOrderButton } from "@/components/order-cancel-button";

interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string }>;
}

export const metadata = { title: "Order Details" };

export default async function OrderPage({ params, searchParams }: OrderPageProps) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const order = await prisma.order.findUnique({
    where: { id: resolvedParams.id },
    include: {
      items: { include: { product: true } },
      user: { select: { name: true, email: true } },
    },
  });

  if (!order) notFound();
  if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
    redirect("/orders");
  }

  const shipping = Number(order.totalAmount) >= 100 ? 0 : 9.99;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Success banner */}
      {resolvedSearchParams.success && (
        <div className="mb-6 bg-green-50 border border-green-200 p-4 flex items-center gap-3">
          <svg className="text-green-600 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-green-800">Order placed successfully!</p>
            <p className="text-xs text-green-600 mt-0.5">
              Thank you for your purchase. We'll process your order shortly.
            </p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <Link href="/orders" className="text-xs text-ink-400 hover:text-ink-950 transition-colors mb-2 block">
            ← Back to orders
          </Link>
          <h1 className="font-display text-3xl text-ink-950">Order Details</h1>
          <p className="text-sm text-ink-400 mt-1">
            #{order.id.slice(-12).toUpperCase()} · {formatDate(order.createdAt)}
          </p>
        </div>
        <span className={`badge px-3 py-1.5 text-xs ${getOrderStatusColor(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-display text-lg text-ink-950 mb-3">Items</h2>
          {order.items.map((item) => (
            <div key={item.id} className="card flex items-center gap-4 p-4">
              <div className="relative w-16 h-16 flex-shrink-0 bg-ink-100 overflow-hidden">
                <Image
                  src={item.product.image}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-ink-950 line-clamp-1">
                  {item.product.name}
                </p>
                <p className="text-xs text-ink-400">{item.product.category}</p>
                <p className="text-xs text-ink-500 mt-1">
                  {formatPrice(item.price)} × {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-sm text-ink-950">
                {formatPrice(Number(item.price) * item.quantity)}
              </span>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-base text-ink-950 mb-4">Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-ink-600">
                <span>Subtotal</span>
                <span>{formatPrice(Number(order.totalAmount))}</span>
              </div>
              <div className="flex justify-between text-ink-600">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-semibold text-ink-950 border-t border-ink-100 pt-2 mt-2">
                <span>Total</span>
                <span>{formatPrice(Number(order.totalAmount) + shipping)}</span>
              </div>
            </div>
          </div>

          {order.address && (
            <div className="card p-5">
              <h2 className="font-display text-base text-ink-950 mb-2">Shipping To</h2>
              <p className="text-sm text-ink-600 leading-relaxed">{order.address}</p>
            </div>
          )}

          {order.notes && (
            <div className="card p-5">
              <h2 className="font-display text-base text-ink-950 mb-2">Notes</h2>
              <p className="text-sm text-ink-600">{order.notes}</p>
            </div>
          )}

          {order.status === "PENDING" && (
            <CancelOrderButton orderId={order.id} />
          )}
        </div>
      </div>
    </div>
  );
}
