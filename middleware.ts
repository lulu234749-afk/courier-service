// middleware.ts
import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";

// ✅ Initialize your intl middleware as before
const intlMiddleware = createMiddleware({
  locales: ["en", "es", "fr", "de", "zh", "ar"],
  defaultLocale: "en",
});

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // ✅ Skip middleware for static files, API routes, favicon, and common asset folders
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/favicon.ico" || // ← Added line
    pathname.startsWith("/images") ||
    pathname.startsWith("/uploads") ||
    pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|webp|css|js)$/)
  ) {
    return NextResponse.next();
  }

  // ✅ Run the NextIntl middleware for all other routes
  return intlMiddleware(request);
}

export const config = {
  // Only run middleware for routes that are locale-prefixed (plus root redirect handled in app/page.tsx)
  matcher: ["/(en|es|fr|de|zh|ar)/:path*"],
};
