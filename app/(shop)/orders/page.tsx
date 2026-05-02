import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, getOrderStatusColor } from "@/lib/utils";

export const metadata = { title: "My Orders" };

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login?callbackUrl=/orders");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: { product: true },
        take: 3,
      },
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl text-ink-950 mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📦</div>
          <h2 className="font-display text-2xl text-ink-950 mb-2">No orders yet</h2>
          <p className="text-ink-500 mb-8">Start shopping to see your orders here.</p>
          <Link href="/products" className="btn-primary px-8 py-3">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="card block p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <p className="text-xs text-ink-400 mb-1">
                    Order #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-sm text-ink-500">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`badge text-xs ${getOrderStatusColor(order.status)}`}
                  >
                    {order.status}
                  </span>
                  <span className="font-semibold text-ink-950">
                    {formatPrice(order.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Preview items */}
              <div className="flex items-center gap-2">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="w-10 h-10 bg-ink-100 overflow-hidden flex-shrink-0 relative"
                  >
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
                {order._count.items > 3 && (
                  <div className="w-10 h-10 bg-ink-100 flex items-center justify-center text-xs text-ink-500">
                    +{order._count.items - 3}
                  </div>
                )}
                <span className="ml-2 text-sm text-ink-400">
                  {order._count.items} item{order._count.items !== 1 ? "s" : ""}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
