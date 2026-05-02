import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-ink-50 flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Admin topbar */}
        <header className="h-14 bg-white border-b border-ink-100 flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-ink-500">Admin Panel</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs text-ink-500 hover:text-ink-950 transition-colors"
            >
              View store →
            </Link>
            <div className="w-7 h-7 bg-accent text-white text-xs font-medium flex items-center justify-center">
              A
            </div>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
