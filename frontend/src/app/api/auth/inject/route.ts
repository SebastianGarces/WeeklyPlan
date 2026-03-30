import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request: NextRequest) {
  const token = request.headers.get("X-PA-Auth-Token");

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 401 });
  }

  // Decode JWT to validate structure (backend validates signature on every request)
  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Invalid JWT format");

    const payload = JSON.parse(atob(parts[1]));
    if (!payload.sub || !payload.exp) throw new Error("Missing required claims");

    // Check expiration
    if (payload.exp * 1000 < Date.now()) {
      return NextResponse.json({ error: "Token expired" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  }

  const isRemote = process.env.INTEGRATION_MODE === "remote";

  const cookieStore = await cookies();
  cookieStore.set("auth_token", token, {
    httpOnly: true,
    secure: isRemote || process.env.NODE_ENV === "production",
    sameSite: isRemote ? "none" : "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });

  return NextResponse.json({ success: true });
}
