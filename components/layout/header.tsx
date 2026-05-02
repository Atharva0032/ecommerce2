"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/hooks/use-cart";
import { useState } from "react";

export function Header() {
  const { data: session } = useSession();
  const { cartCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-ink-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="font-display text-xl tracking-tight text-ink-950 hover:text-accent transition-colors">
            STORE
          </Link>

          {/* Nav links — desktop */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/products" className="text-sm text-ink-600 hover:text-ink-950 transition-colors tracking-wide">
              Products
            </Link>
            {session?.user.role === "ADMIN" && (
              <Link href="/admin/dashboard" className="text-sm text-accent hover:text-accent-dark transition-colors tracking-wide">
                Admin
              </Link>
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2 text-ink-600 hover:text-ink-950 transition-colors"
              aria-label="Cart"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-ink-950 text-white text-[10px] font-bold flex items-center justify-center">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* User */}
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-2 text-ink-600 hover:text-ink-950 transition-colors"
                >
                  <div className="w-7 h-7 bg-ink-950 text-white text-xs font-medium flex items-center justify-center">
                    {session.user.name?.[0]?.toUpperCase() ?? session.user.email?.[0]?.toUpperCase()}
                  </div>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-1 w-48 bg-white border border-ink-100 shadow-lg z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-ink-100">
                      <p className="text-xs text-ink-500">Signed in as</p>
                      <p className="text-sm font-medium text-ink-950 truncate">{session.user.email}</p>
                    </div>
                    <div className="py-1">
                      <Link href="/orders" className="block px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                        My Orders
                      </Link>
                      {session.user.role === "ADMIN" && (
                        <Link href="/admin/dashboard" className="block px-4 py-2 text-sm text-ink-700 hover:bg-ink-50 transition-colors" onClick={() => setUserMenuOpen(false)}>
                          Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: "/" }); }}
                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-ink-50 transition-colors"
                      >
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/login" className="btn-ghost text-sm py-2">
                  Sign in
                </Link>
                <Link href="/signup" className="btn-primary py-2 text-sm">
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-ink-600 hover:text-ink-950 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-ink-100 bg-white animate-slide-up">
          <div className="px-4 py-4 space-y-1">
            <Link href="/products" className="block py-2 text-sm text-ink-700 hover:text-ink-950" onClick={() => setMenuOpen(false)}>Products</Link>
            {session ? (
              <>
                <Link href="/orders" className="block py-2 text-sm text-ink-700 hover:text-ink-950" onClick={() => setMenuOpen(false)}>My Orders</Link>
                {session.user.role === "ADMIN" && (
                  <Link href="/admin/dashboard" className="block py-2 text-sm text-accent" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
                )}
                <button onClick={() => signOut({ callbackUrl: "/" })} className="block py-2 text-sm text-red-600">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="block py-2 text-sm text-ink-700" onClick={() => setMenuOpen(false)}>Sign in</Link>
                <Link href="/signup" className="block py-2 text-sm text-ink-700" onClick={() => setMenuOpen(false)}>Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
