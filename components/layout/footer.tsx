import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="font-display text-lg text-ink-950 mb-3">STORE</h3>
            <p className="text-sm text-ink-500 leading-relaxed max-w-xs">
              Curated products for the modern lifestyle. Quality over quantity, always.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-medium tracking-widest uppercase text-ink-400 mb-4">Shop</h4>
            <ul className="space-y-2">
              {["Products", "Cart", "Orders"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${item.toLowerCase()}`}
                    className="text-sm text-ink-500 hover:text-ink-950 transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-medium tracking-widest uppercase text-ink-400 mb-4">Account</h4>
            <ul className="space-y-2">
              {[{ label: "Sign in", href: "/login" }, { label: "Create account", href: "/signup" }].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-ink-500 hover:text-ink-950 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-8 border-t border-ink-100 flex items-center justify-between">
          <p className="text-xs text-ink-400">
            © {new Date().getFullYear()} STORE. All rights reserved.
          </p>
          <p className="text-xs text-ink-400">Built with Next.js & Tailwind</p>
        </div>
      </div>
    </footer>
  );
}
