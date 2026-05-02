import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-ink-50 flex flex-col">
      <header className="px-6 py-4">
        <Link href="/" className="font-display text-xl tracking-tight text-ink-950 hover:text-accent transition-colors">
          STORE
        </Link>
      </header>
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  );
}
