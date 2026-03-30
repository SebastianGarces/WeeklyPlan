"use server";

import { redirect } from "next/navigation";
import { setAuthCookie, clearAuthCookie } from "@/lib/auth/helpers";
import type { AuthUser } from "@/lib/api/types";

const API_BASE = process.env.API_URL || "http://localhost:8080";

interface AuthResult {
  success: boolean;
  user?: AuthUser;
  token?: string;
  error?: string;
}

export async function loginAction(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({ error: "Login failed" }));
      return { success: false, error: body.error || `HTTP ${res.status}` };
    }

    const data = await res.json();
    await setAuthCookie(data.token);

    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch {
    return { success: false, error: "Unable to connect to server" };
  }
}

export async function registerAction(
  name: string,
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!res.ok) {
      const body = await res
        .json()
        .catch(() => ({ error: "Registration failed" }));
      return { success: false, error: body.error || `HTTP ${res.status}` };
    }

    const data = await res.json();
    await setAuthCookie(data.token);

    return {
      success: true,
      user: data.user,
      token: data.token,
    };
  } catch {
    return { success: false, error: "Unable to connect to server" };
  }
}

export async function logoutAction(): Promise<void> {
  await clearAuthCookie();
  redirect("/login");
}
