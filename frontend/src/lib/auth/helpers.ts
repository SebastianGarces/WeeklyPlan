import { cookies } from "next/headers";
import type { AuthUser } from "@/lib/api/types";

export const AUTH_COOKIE_NAME = "auth_token";

interface AuthData {
  user: AuthUser;
  token: string;
}

/**
 * Read the JWT from the auth cookie and decode the payload to extract user info.
 * No signature verification — the Java backend validates every request.
 * Returns null if no cookie or decode fails.
 */
export async function getAuthFromCookie(): Promise<AuthData | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf-8")
    );

    // Check expiration
    if (payload.exp && payload.exp * 1000 < Date.now()) return null;

    return {
      user: {
        id: payload.sub,
        name: payload.name || "",
        email: payload.email || "",
        role: payload.role || "member",
      },
      token,
    };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}
