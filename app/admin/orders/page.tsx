import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, getOrderStatusColor } from "@/lib/utils";
import { OrderStatusUpdater } from "@/components/admin/order-status-updater";

export const metadata = { title: "Admin — Orders" };

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl text-ink-950">Orders</h1>
        <p className="text-sm text-ink-400 mt-1">{orders.length} total</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-100">
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Order</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Customer</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Date</th>
                <th className="text-right px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Items</th>
                <th className="text-right px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Total</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-ink-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs text-ink-500">
                      #{order.id.slice(-8).toUpperCase()}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink-950">{order.user.name ?? "—"}</p>
                    <p className="text-xs text-ink-400">{order.user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-ink-500 text-xs whitespace-nowrap">
                    {formatDate(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right text-ink-600">
                    {order.items.length}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-ink-950">
                    {formatPrice(order.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <OrderStatusUpdater
                      orderId={order.id}
                      currentStatus={order.status}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {orders.length === 0 && (
            <div className="text-center py-12">
              <p className="text-ink-400 text-sm">No orders yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
