"use server";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { jwtVerify } from "jose";
import type { AppSession } from "./types";

async function _resolveSession(): Promise<AppSession | null> {
  const integrationMode = process.env.INTEGRATION_MODE || "standalone";

  if (integrationMode === "remote") {
    return resolveFromHostToken();
  }
  return resolveFromNextAuth();
}

// Cache per-request (same pattern NextAuth uses)
export const resolveSession = cache(_resolveSession);

async function resolveFromNextAuth(): Promise<AppSession | null> {
  // Dynamic import to avoid loading NextAuth in remote mode
  const { auth } = await import("./index");
  const session = await auth();
  if (!session?.user) return null;
  return {
    user: {
      id: (session.user as { id: string }).id,
      name: session.user.name || "",
      email: session.user.email || "",
      role: (session.user as { role: string }).role || "member",
    },
  };
}

async function resolveFromHostToken(): Promise<AppSession | null> {
  const secret = process.env.PA_JWT_SECRET;
  if (!secret) {
    console.error("PA_JWT_SECRET not configured for remote mode");
    return null;
  }

  // Try header first, then cookie
  const headerStore = await headers();
  let token = headerStore.get("x-pa-auth-token");

  if (!token) {
    const cookieStore = await cookies();
    const tokenCookie = cookieStore.get("pa_session_token");
    token = tokenCookie?.value || null;
  }

  if (!token) return null;

  try {
    const secretKey = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, secretKey);

    return {
      user: {
        id: payload.sub || (payload.id as string) || "",
        name: (payload.name as string) || "",
        email: (payload.email as string) || "",
        role: (payload.role as string) || "member",
      },
    };
  } catch {
    console.error("Failed to verify host token");
    return null;
  }
}
