"use server";

import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getAuthFromCookie } from "./helpers";
import type { AuthUser } from "@/lib/api/types";

export interface AppSession {
  user: AuthUser;
}

async function _resolveSession(): Promise<AppSession | null> {
  const integrationMode = process.env.INTEGRATION_MODE || "standalone";

  if (integrationMode === "remote") {
    return resolveFromHostToken();
  }
  return resolveFromCookie();
}

// Cache per-request
export const resolveSession = cache(_resolveSession);

async function resolveFromCookie(): Promise<AppSession | null> {
  const authData = await getAuthFromCookie();
  if (!authData?.user) return null;
  return { user: authData.user };
}

async function resolveFromHostToken(): Promise<AppSession | null> {
  // Try header first (host-injected), then cookie (bridge-injected)
  const headerStore = await headers();
  let token = headerStore.get("x-pa-auth-token");

  if (!token) {
    const cookieStore = await cookies();
    const authTokenCookie = cookieStore.get("auth_token");
    const paTokenCookie = cookieStore.get("pa_session_token");
    token = authTokenCookie?.value || paTokenCookie?.value || null;
  }

  if (!token) return null;

  try {
    // Decode JWT payload (no signature verification — backend validates every request)
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf-8")
    );

    if (payload.exp && payload.exp * 1000 < Date.now()) return null;

    return {
      user: {
        id: payload.sub || payload.id || "",
        name: payload.name || "",
        email: payload.email || "",
        role: payload.role || "member",
      },
    };
  } catch {
    console.error("Failed to decode host token");
    return null;
  }
}
