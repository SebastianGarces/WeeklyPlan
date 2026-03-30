import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const AUTH_COOKIE = "auth_token";

const PROTECTED_PREFIXES = [
  "/commits",
  "/plan",
  "/reconciliation",
  "/history",
  "/admin",
  "/manager",
];

const AUTH_PAGES = ["/login", "/register"];

const ADMIN_PREFIXES = ["/admin"];
const MANAGER_PREFIXES = ["/manager"];

function decodeRole(token: string): string | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf-8")
    );
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;
    return payload.role || null;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE)?.value;
  const role = token ? decodeRole(token) : null;
  const isAuthenticated = !!role;

  // Protected routes: redirect to login if not authenticated
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Auth pages: redirect to app if already authenticated
  if (AUTH_PAGES.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL("/commits", request.url));
  }

  // Admin role check
  const isAdmin = ADMIN_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (isAdmin && role !== "admin") {
    return NextResponse.redirect(new URL("/commits", request.url));
  }

  // Manager role check
  const isManager = MANAGER_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
  if (isManager && role !== "manager" && role !== "admin") {
    return NextResponse.redirect(new URL("/commits", request.url));
  }

  return NextResponse.next();
}

export const proxyConfig = {
  matcher: [
    "/commits/:path*",
    "/plan/:path*",
    "/reconciliation/:path*",
    "/history/:path*",
    "/admin/:path*",
    "/manager/:path*",
    "/login",
    "/register",
  ],
};
