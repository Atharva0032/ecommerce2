"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid email or password. Please try again.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm animate-slide-up">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl text-ink-950 mb-2">Welcome back</h1>
        <p className="text-sm text-ink-500">Sign in to your account</p>
      </div>

      <div className="card p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              suppressHydrationWarning
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              type="password"
              className="input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              suppressHydrationWarning
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 p-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 text-sm tracking-widest uppercase mt-2"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        {/* Demo credentials */}
        <div className="mt-4 p-3 bg-ink-50 border border-ink-100">
          <p className="text-xs text-ink-500 font-medium mb-2">Demo credentials:</p>
          <button
            type="button"
            onClick={() => { setEmail("user@store.com"); setPassword("user123"); }}
            className="block text-xs text-ink-500 hover:text-ink-950 transition-colors mb-1"
          >
            User: user@store.com / user123
          </button>
          <button
            type="button"
            onClick={() => { setEmail("admin@store.com"); setPassword("admin123"); }}
            className="block text-xs text-ink-500 hover:text-ink-950 transition-colors"
          >
            Admin: admin@store.com / admin123
          </button>
        </div>
      </div>

      <p className="text-center text-sm text-ink-500 mt-6">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-ink-950 hover:text-accent font-medium transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  );
}
