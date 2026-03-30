import { describe, it, expect, vi, beforeEach } from "vitest";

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

describe("Manifest API Enhanced", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    delete process.env.INTEGRATION_MODE;
    delete process.env.MODULE_BASE_PATH;
  });

  it("includes integration metadata", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.integration).toBeDefined();
    expect(call.integration.bridgeVersion).toBe("1.0.0");
    expect(call.integration.bridgeChannel).toBe("wcm-bridge:");
  });

  it("includes bridge events in integration metadata", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.integration.events.emitted).toContain("wcm:ready");
    expect(call.integration.events.emitted).toContain("wcm:resize");
    expect(call.integration.events.emitted).toContain("wcm:route-change");
    expect(call.integration.events.emitted).toContain("wcm:error");
    expect(call.integration.events.consumed).toContain("host:auth-token");
    expect(call.integration.events.consumed).toContain("host:navigate");
  });

  it("includes iframe attributes", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.integration.iframeAttributes).toBeDefined();
    expect(call.integration.iframeAttributes.allow).toBe("clipboard-write");
    expect(call.integration.iframeAttributes.sandbox).toContain("allow-scripts");
  });

  it("includes auth inject endpoint", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.auth.injectEndpoint).toBe("/api/auth/inject");
    expect(call.auth.bridgeEvent).toBe("host:auth-token");
  });

  it("includes RCDO management route", async () => {
    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    const rcdoRoute = call.routes.find((r: { path: string }) => r.path === "/admin/rcdo");
    expect(rcdoRoute).toBeDefined();
    expect(rcdoRoute.requiredRole).toBe("admin");
  });

  it("reflects integration mode from env", async () => {
    process.env.INTEGRATION_MODE = "remote";
    vi.resetModules();

    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.integration.mode).toBe("remote");
  });

  it("includes basePath from env", async () => {
    process.env.MODULE_BASE_PATH = "/weekly-commits";
    vi.resetModules();

    const { GET } = await import("@/app/api/manifest/route");
    await GET();
    const { NextResponse } = await import("next/server");
    const call = (NextResponse.json as ReturnType<typeof vi.fn>).mock.calls[0][0];

    expect(call.integration.basePath).toBe("/weekly-commits");
  });
});
