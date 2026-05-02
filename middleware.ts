import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { token } = req.nextauth;
    const { pathname } = req.nextUrl;

    // Admin routes — require ADMIN role
    if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;

        // Public paths — always allow
        const publicPaths = ["/", "/products", "/login", "/signup"];
        if (publicPaths.some((p) => pathname === p || pathname.startsWith("/products/"))) {
          return true;
        }

        // API auth routes — always allow
        if (pathname.startsWith("/api/auth")) return true;

        // Public API routes
        if (pathname === "/api/products" || pathname.match(/^\/api\/products\/[^/]+$/)) {
          return true;
        }

        // All other routes require authentication
        return !!token;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
};
