import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  if (process.env.INTEGRATION_MODE === "remote") {
    const { pathname } = request.nextUrl;

    // Block auth routes in remote mode
    if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
      return NextResponse.redirect(new URL("/commits", request.url));
    }
    if (pathname.startsWith("/api/auth")) {
      return NextResponse.json(
        { error: "Authentication handled by host application" },
        { status: 404 }
      );
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/register", "/api/auth/:path*"],
};
