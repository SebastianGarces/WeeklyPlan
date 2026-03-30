import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock NextResponse
vi.mock("next/server", async () => {
  const actual = await vi.importActual<Record<string, unknown>>("next/server");
  const actualNextResponse = actual.NextResponse as Record<string, unknown> || {};
  return {
    ...actual,
    NextResponse: {
      ...actualNextResponse,
      json: vi.fn((body: unknown) => ({ body, status: 200 })),
    },
  };
});

describe("Health Check API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.INTEGRATION_MODE;
  });

  it("returns ok status", async () => {
    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    expect(response).toBeDefined();
  });

  it("includes version", async () => {
    const { GET } = await import("@/app/api/health/route");
    const response = await GET();
    // NextResponse.json was called with status ok and version
    const { NextResponse } = await import("next/server");
    expect(NextResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "ok",
        version: "0.1.0",
      })
    );
  });

  it("includes integration mode", async () => {
    process.env.INTEGRATION_MODE = "remote";
    // Re-import to get fresh module
    vi.resetModules();
    const { GET } = await import("@/app/api/health/route");
    await GET();
    const { NextResponse } = await import("next/server");
    expect(NextResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "remote",
      })
    );
  });
});

describe("Manifest API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns module metadata", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    expect(NextResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "weekly-commit-module",
        version: "0.1.0",
      })
    );
  });

  it("includes route definitions", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.routes).toBeInstanceOf(Array);
    expect(call.routes.length).toBeGreaterThan(0);
    expect(call.routes[0]).toHaveProperty("path");
    expect(call.routes[0]).toHaveProperty("label");
  });

  it("includes auth contract", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.auth).toHaveProperty("tokenHeader");
    expect(call.auth).toHaveProperty("tokenCookie");
    expect(call.auth).toHaveProperty("sessionShape");
  });

  it("includes health check path", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.healthCheck).toBe("/api/health");
  });
});
