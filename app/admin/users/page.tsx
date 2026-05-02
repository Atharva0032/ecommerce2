import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Admin — Users" };

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl text-ink-950">Users</h1>
        <p className="text-sm text-ink-400 mt-1">{users.length} total</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ink-50 border-b border-ink-100">
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">User</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Role</th>
                <th className="text-left px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Joined</th>
                <th className="text-right px-4 py-3 text-xs font-medium tracking-wider uppercase text-ink-400">Orders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-50">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-ink-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-ink-950 text-white text-xs font-medium flex items-center justify-center flex-shrink-0">
                        {user.name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-ink-950">{user.name ?? "—"}</p>
                        <p className="text-xs text-ink-400">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge text-xs px-2.5 py-0.5 ${
                        user.role === "ADMIN"
                          ? "bg-accent/10 text-accent-dark"
                          : "bg-ink-100 text-ink-600"
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-500 text-xs">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-ink-950">
                    {user._count.orders}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12">
              <p className="text-ink-400 text-sm">No users yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
