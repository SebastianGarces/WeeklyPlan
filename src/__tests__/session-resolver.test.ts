import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn(),
  headers: vi.fn(),
}));

// Mock react cache to just pass through
vi.mock("react", async () => {
  const actual = await vi.importActual("react");
  return {
    ...actual,
    cache: (fn: Function) => fn,
  };
});

// Mock the auth index module (NextAuth)
vi.mock("@/lib/auth/index", () => ({
  auth: vi.fn(),
}));

// Mock jose
vi.mock("jose", () => ({
  jwtVerify: vi.fn(),
}));

import { cookies, headers } from "next/headers";
import { jwtVerify } from "jose";

describe("session-resolver", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    delete process.env.INTEGRATION_MODE;
    delete process.env.PA_JWT_SECRET;
  });

  describe("standalone mode (default)", () => {
    it("delegates to NextAuth auth() in standalone mode", async () => {
      process.env.INTEGRATION_MODE = "standalone";

      const { auth } = await import("@/lib/auth/index");
      (auth as ReturnType<typeof vi.fn>).mockResolvedValue({
        user: {
          id: "user-1",
          name: "Test User",
          email: "test@example.com",
          role: "member",
        },
      });

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toEqual({
        user: {
          id: "user-1",
          name: "Test User",
          email: "test@example.com",
          role: "member",
        },
      });
    });

    it("returns null when NextAuth session is null", async () => {
      process.env.INTEGRATION_MODE = "standalone";

      const { auth } = await import("@/lib/auth/index");
      (auth as ReturnType<typeof vi.fn>).mockResolvedValue(null);

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toBeNull();
    });

    it("defaults to standalone when INTEGRATION_MODE is not set", async () => {
      const { auth } = await import("@/lib/auth/index");
      (auth as ReturnType<typeof vi.fn>).mockResolvedValue({
        user: {
          id: "user-1",
          name: "Test User",
          email: "test@example.com",
          role: "manager",
        },
      });

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).not.toBeNull();
      expect(session!.user.role).toBe("manager");
    });
  });

  describe("remote mode", () => {
    beforeEach(() => {
      process.env.INTEGRATION_MODE = "remote";
      process.env.PA_JWT_SECRET = "test-secret-key";
    });

    it("validates JWT from X-PA-Auth-Token header", async () => {
      const mockHeaders = {
        get: vi.fn((name: string) => {
          if (name === "x-pa-auth-token") return "valid-token";
          return null;
        }),
      };
      (headers as ReturnType<typeof vi.fn>).mockResolvedValue(mockHeaders);

      (jwtVerify as ReturnType<typeof vi.fn>).mockResolvedValue({
        payload: {
          sub: "user-2",
          name: "Remote User",
          email: "remote@example.com",
          role: "member",
        },
      });

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toEqual({
        user: {
          id: "user-2",
          name: "Remote User",
          email: "remote@example.com",
          role: "member",
        },
      });
      expect(jwtVerify).toHaveBeenCalled();
    });

    it("falls back to pa_session_token cookie when header is missing", async () => {
      const mockHeaders = {
        get: vi.fn(() => null),
      };
      (headers as ReturnType<typeof vi.fn>).mockResolvedValue(mockHeaders);

      const mockCookies = {
        get: vi.fn((name: string) => {
          if (name === "pa_session_token") return { value: "cookie-token" };
          return undefined;
        }),
      };
      (cookies as ReturnType<typeof vi.fn>).mockResolvedValue(mockCookies);

      (jwtVerify as ReturnType<typeof vi.fn>).mockResolvedValue({
        payload: {
          sub: "user-3",
          name: "Cookie User",
          email: "cookie@example.com",
          role: "manager",
        },
      });

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toEqual({
        user: {
          id: "user-3",
          name: "Cookie User",
          email: "cookie@example.com",
          role: "manager",
        },
      });
    });

    it("returns null when no token is present", async () => {
      const mockHeaders = {
        get: vi.fn(() => null),
      };
      (headers as ReturnType<typeof vi.fn>).mockResolvedValue(mockHeaders);

      const mockCookies = {
        get: vi.fn(() => undefined),
      };
      (cookies as ReturnType<typeof vi.fn>).mockResolvedValue(mockCookies);

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toBeNull();
    });

    it("returns null when JWT verification fails", async () => {
      const mockHeaders = {
        get: vi.fn((name: string) => {
          if (name === "x-pa-auth-token") return "invalid-token";
          return null;
        }),
      };
      (headers as ReturnType<typeof vi.fn>).mockResolvedValue(mockHeaders);

      (jwtVerify as ReturnType<typeof vi.fn>).mockRejectedValue(
        new Error("Invalid signature")
      );

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toBeNull();
    });

    it("returns null when PA_JWT_SECRET is not configured", async () => {
      delete process.env.PA_JWT_SECRET;

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session).toBeNull();
    });

    it("uses payload.id when sub is not present", async () => {
      const mockHeaders = {
        get: vi.fn((name: string) => {
          if (name === "x-pa-auth-token") return "valid-token";
          return null;
        }),
      };
      (headers as ReturnType<typeof vi.fn>).mockResolvedValue(mockHeaders);

      (jwtVerify as ReturnType<typeof vi.fn>).mockResolvedValue({
        payload: {
          id: "user-4",
          name: "Alt User",
          email: "alt@example.com",
          role: "admin",
        },
      });

      const { resolveSession } = await import("@/lib/auth/session-resolver");
      const session = await resolveSession();

      expect(session!.user.id).toBe("user-4");
    });
  });
});
