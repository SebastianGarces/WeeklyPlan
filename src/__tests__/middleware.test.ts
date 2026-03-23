import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";

// Mock NextResponse methods
vi.mock("next/server", async () => {
  const actual = await vi.importActual("next/server");
  return {
    ...actual,
    NextResponse: {
      ...actual.NextResponse,
      redirect: vi.fn((url: URL) => ({ type: "redirect", url: url.toString() })),
      json: vi.fn((body: unknown, init?: { status?: number }) => ({
        type: "json",
        body,
        status: init?.status,
      })),
      next: vi.fn(() => ({ type: "next" })),
    },
  };
});

import { middleware } from "@/middleware";

describe("middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.INTEGRATION_MODE;
  });

  function createRequest(pathname: string): NextRequest {
    const url = new URL(`http://localhost:3200${pathname}`);
    return new NextRequest(url);
  }

  describe("standalone mode", () => {
    it("passes through all requests in standalone mode", () => {
      process.env.INTEGRATION_MODE = "standalone";

      const result = middleware(createRequest("/login"));
      expect(NextResponse.next).toHaveBeenCalled();
    });

    it("passes through when INTEGRATION_MODE is not set", () => {
      const result = middleware(createRequest("/login"));
      expect(NextResponse.next).toHaveBeenCalled();
    });
  });

  describe("remote mode", () => {
    beforeEach(() => {
      process.env.INTEGRATION_MODE = "remote";
    });

    it("redirects /login to /commits", () => {
      const result = middleware(createRequest("/login"));
      expect(NextResponse.redirect).toHaveBeenCalled();
      const redirectUrl = (NextResponse.redirect as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(redirectUrl.toString()).toContain("/commits");
    });

    it("redirects /register to /commits", () => {
      const result = middleware(createRequest("/register"));
      expect(NextResponse.redirect).toHaveBeenCalled();
      const redirectUrl = (NextResponse.redirect as ReturnType<typeof vi.fn>).mock.calls[0][0];
      expect(redirectUrl.toString()).toContain("/commits");
    });

    it("blocks /api/auth routes with 404", () => {
      const result = middleware(createRequest("/api/auth/callback/credentials"));
      expect(NextResponse.json).toHaveBeenCalledWith(
        { error: "Authentication handled by host application" },
        { status: 404 }
      );
    });

    it("allows non-auth routes through", () => {
      const result = middleware(createRequest("/commits"));
      expect(NextResponse.next).toHaveBeenCalled();
    });
  });
});
