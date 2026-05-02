import { prisma } from "@/lib/prisma";
import { formatPrice, formatDate, getOrderStatusColor } from "@/lib/utils";
import Link from "next/link";

export const metadata = { title: "Admin Dashboard" };

async function getDashboardStats() {
  const [
    totalOrders,
    revenueResult,
    totalProducts,
    totalUsers,
    recentOrders,
    ordersByStatus,
    lowStockProducts,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: { not: "CANCELLED" } },
    }),
    prisma.product.count(),
    prisma.user.count({ where: { role: "USER" } }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.order.groupBy({ by: ["status"], _count: true }),
    prisma.product.findMany({
      where: { stock: { lte: 10 } },
      orderBy: { stock: "asc" },
      take: 5,
    }),
  ]);

  return {
    totalOrders,
    totalRevenue: Number(revenueResult._sum.totalAmount ?? 0),
    totalProducts,
    totalUsers,
    recentOrders,
    ordersByStatus,
    lowStockProducts,
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      label: "Total Revenue",
      value: formatPrice(stats.totalRevenue),
      sub: "excl. cancelled",
      color: "bg-accent/10 text-accent-dark",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders.toString(),
      sub: "all time",
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Products",
      value: stats.totalProducts.toString(),
      sub: "in catalog",
      color: "bg-green-50 text-green-700",
    },
    {
      label: "Customers",
      value: stats.totalUsers.toString(),
      sub: "registered",
      color: "bg-purple-50 text-purple-700",
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl text-ink-950 mb-1">Dashboard</h1>
        <p className="text-sm text-ink-400">Welcome back. Here's what's happening.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="card p-5">
            <p className="text-xs font-medium tracking-wider uppercase text-ink-400 mb-2">
              {card.label}
            </p>
            <p className="font-display text-2xl text-ink-950 mb-1">{card.value}</p>
            <p className="text-xs text-ink-400">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100">
            <h2 className="font-display text-base text-ink-950">Recent Orders</h2>
            <Link href="/admin/orders" className="text-xs text-ink-500 hover:text-ink-950 transition-colors">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-ink-50">
            {stats.recentOrders.length === 0 ? (
              <p className="px-5 py-8 text-sm text-ink-400 text-center">No orders yet.</p>
            ) : (
              stats.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-ink-50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-ink-950">
                      {order.user.name ?? order.user.email}
                    </p>
                    <p className="text-xs text-ink-400">{formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge text-xs ${getOrderStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <span className="text-sm font-semibold text-ink-950">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Order status breakdown */}
          <div className="card p-5">
            <h2 className="font-display text-base text-ink-950 mb-4">Order Status</h2>
            <div className="space-y-2">
              {stats.ordersByStatus.map(({ status, _count }) => (
                <div key={status} className="flex items-center justify-between">
                  <span className={`badge text-xs ${getOrderStatusColor(status)}`}>
                    {status}
                  </span>
                  <span className="text-sm font-medium text-ink-950">{_count}</span>
                </div>
              ))}
              {stats.ordersByStatus.length === 0 && (
                <p className="text-sm text-ink-400">No orders yet.</p>
              )}
            </div>
          </div>

          {/* Low stock warning */}
          <div className="card p-5">
            <h2 className="font-display text-base text-ink-950 mb-4">Low Stock</h2>
            <div className="space-y-2">
              {stats.lowStockProducts.length === 0 ? (
                <p className="text-sm text-green-700">All products well-stocked ✓</p>
              ) : (
                stats.lowStockProducts.map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <p className="text-sm text-ink-700 line-clamp-1 flex-1">{p.name}</p>
                    <span
                      className={`ml-2 text-xs font-medium px-2 py-0.5 ${
                        p.stock === 0
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {p.stock === 0 ? "Out" : `${p.stock} left`}
                    </span>
                  </div>
                ))
              )}
            </div>
            <Link href="/admin/products" className="text-xs text-ink-500 hover:text-ink-950 transition-colors mt-3 block">
              Manage products →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
