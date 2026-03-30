import { describe, it, expect, vi, beforeEach } from "vitest";

// Helper to create a valid JWT-like token (header.payload.signature)
function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  const sig = btoa("fake-signature");
  return `${header}.${body}.${sig}`;
}

// Mock cookies
const mockSet = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    set: mockSet,
  }),
}));

// Mock NextRequest/NextResponse
vi.mock("next/server", async () => {
  return {
    NextRequest: class MockNextRequest {
      private _headers: Map<string, string>;
      constructor(url: string, init?: { method?: string; headers?: Record<string, string> }) {
        this._headers = new Map(Object.entries(init?.headers || {}));
      }
      get headers() {
        return {
          get: (name: string) => this._headers.get(name) || null,
        };
      }
    },
    NextResponse: {
      json: (body: unknown, init?: { status?: number }) => ({
        body,
        status: init?.status || 200,
      }),
    },
  };
});

describe("Auth Inject API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    delete process.env.INTEGRATION_MODE;
  });

  it("sets auth_token cookie with valid token", async () => {
    const validPayload = {
      sub: "user-123",
      exp: Math.floor(Date.now() / 1000) + 3600, // expires in 1 hour
      name: "Test User",
      email: "test@example.com",
      role: "member",
    };
    const token = makeToken(validPayload);

    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: { "X-PA-Auth-Token": token },
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ success: true });
    expect(mockSet).toHaveBeenCalledWith(
      "auth_token",
      token,
      expect.objectContaining({
        httpOnly: true,
        path: "/",
      })
    );
  });

  it("returns 401 when token header is missing", async () => {
    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: {},
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Missing token" });
    expect(mockSet).not.toHaveBeenCalled();
  });

  it("returns 401 with expired token", async () => {
    const expiredPayload = {
      sub: "user-123",
      exp: Math.floor(Date.now() / 1000) - 3600, // expired 1 hour ago
      name: "Test User",
    };
    const token = makeToken(expiredPayload);

    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: { "X-PA-Auth-Token": token },
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Token expired" });
    expect(mockSet).not.toHaveBeenCalled();
  });

  it("returns 401 with malformed token (not 3 parts)", async () => {
    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: { "X-PA-Auth-Token": "not-a-jwt" },
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid token" });
  });

  it("returns 401 when token payload is missing sub", async () => {
    const incompletPayload = {
      exp: Math.floor(Date.now() / 1000) + 3600,
      // no sub
    };
    const token = makeToken(incompletPayload);

    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: { "X-PA-Auth-Token": token },
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: "Invalid token" });
  });

  it("sets secure and sameSite=none in remote mode", async () => {
    process.env.INTEGRATION_MODE = "remote";

    const validPayload = {
      sub: "user-123",
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
    const token = makeToken(validPayload);

    vi.resetModules();

    const { NextRequest } = await import("next/server");
    const request = new NextRequest("http://localhost:3200/api/auth/inject", {
      method: "POST",
      headers: { "X-PA-Auth-Token": token },
    });

    const { POST } = await import("@/app/api/auth/inject/route");
    const response = await POST(request as any);

    expect(response.status).toBe(200);
    expect(mockSet).toHaveBeenCalledWith(
      "auth_token",
      token,
      expect.objectContaining({
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/",
      })
    );
  });
});
