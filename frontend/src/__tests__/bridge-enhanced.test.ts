import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("Bridge Enhanced", () => {
  beforeEach(() => {
    vi.resetModules();
    delete process.env.NEXT_PUBLIC_PA_HOST_ORIGIN;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("origin validation in onHostEvent", () => {
    it("rejects events from wrong origin when PA_HOST_ORIGIN is set", async () => {
      process.env.NEXT_PUBLIC_PA_HOST_ORIGIN = "https://trusted.example.com";

      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();
      const cleanup = onHostEvent("host:theme-change", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:theme-change",
          payload: { theme: "dark" },
          source: "host",
          timestamp: Date.now(),
        },
        origin: "https://evil.example.com",
      });
      window.dispatchEvent(messageEvent);

      expect(handler).not.toHaveBeenCalled();
      cleanup();
    });

    it("accepts events from correct origin when PA_HOST_ORIGIN is set", async () => {
      process.env.NEXT_PUBLIC_PA_HOST_ORIGIN = "https://trusted.example.com";

      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();
      const cleanup = onHostEvent("host:theme-change", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:theme-change",
          payload: { theme: "dark" },
          source: "host",
          timestamp: Date.now(),
        },
        origin: "https://trusted.example.com",
      });
      window.dispatchEvent(messageEvent);

      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "host:theme-change",
          payload: { theme: "dark" },
        })
      );
      cleanup();
    });

    it("accepts all origins when PA_HOST_ORIGIN is not set", async () => {
      // NEXT_PUBLIC_PA_HOST_ORIGIN is not set (deleted in beforeEach)
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();
      const cleanup = onHostEvent("host:theme-change", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:theme-change",
          payload: { theme: "dark" },
          source: "host",
          timestamp: Date.now(),
        },
        origin: "https://any-origin.example.com",
      });
      window.dispatchEvent(messageEvent);

      expect(handler).toHaveBeenCalled();
      cleanup();
    });
  });

  describe("emitToHost with origin targeting", () => {
    it("targets specific origin when PA_HOST_ORIGIN is set", async () => {
      process.env.NEXT_PUBLIC_PA_HOST_ORIGIN = "https://trusted.example.com";

      const mockPostMessage = vi.fn();
      const mockParent = { postMessage: mockPostMessage };
      Object.defineProperty(window, "parent", {
        value: mockParent,
        writable: true,
        configurable: true,
      });

      const { emitToHost } = await import("@/lib/bridge");
      emitToHost("wcm:navigate", { path: "/commits" });

      expect(mockPostMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          channel: "wcm-bridge:",
          type: "wcm:navigate",
        }),
        "https://trusted.example.com"
      );

      Object.defineProperty(window, "parent", {
        value: window,
        writable: true,
        configurable: true,
      });
    });

    it("uses wildcard origin when PA_HOST_ORIGIN is not set", async () => {
      const mockPostMessage = vi.fn();
      const mockParent = { postMessage: mockPostMessage };
      Object.defineProperty(window, "parent", {
        value: mockParent,
        writable: true,
        configurable: true,
      });

      const { emitToHost } = await import("@/lib/bridge");
      emitToHost("wcm:navigate", { path: "/commits" });

      expect(mockPostMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          channel: "wcm-bridge:",
          type: "wcm:navigate",
        }),
        "*"
      );

      Object.defineProperty(window, "parent", {
        value: window,
        writable: true,
        configurable: true,
      });
    });
  });

  describe("emitReady", () => {
    it("sends wcm:ready event with version", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:ready", handler);

      const { emitReady } = await import("@/lib/bridge");
      emitReady();

      expect(handler).toHaveBeenCalled();
      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.type).toBe("wcm:ready");
      expect(event.detail.payload).toEqual({ version: "0.1.0" });
      expect(event.detail.source).toBe("wcm");

      window.removeEventListener("wcm-bridge:wcm:ready", handler);
    });
  });

  describe("emitResize", () => {
    it("sends wcm:resize event with height", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:resize", handler);

      const { emitResize } = await import("@/lib/bridge");
      emitResize(800);

      expect(handler).toHaveBeenCalled();
      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.type).toBe("wcm:resize");
      expect(event.detail.payload).toEqual({ height: 800 });

      window.removeEventListener("wcm-bridge:wcm:resize", handler);
    });
  });

  describe("emitRouteChange", () => {
    it("sends wcm:route-change event with path", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:route-change", handler);

      const { emitRouteChange } = await import("@/lib/bridge");
      emitRouteChange("/plan");

      expect(handler).toHaveBeenCalled();
      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.type).toBe("wcm:route-change");
      expect(event.detail.payload).toEqual({ path: "/plan" });

      window.removeEventListener("wcm-bridge:wcm:route-change", handler);
    });
  });

  describe("emitError", () => {
    it("sends wcm:error event with error message", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:error", handler);

      const { emitError } = await import("@/lib/bridge");
      emitError("Something went wrong");

      expect(handler).toHaveBeenCalled();
      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.type).toBe("wcm:error");
      expect(event.detail.payload).toEqual({ error: "Something went wrong" });

      window.removeEventListener("wcm-bridge:wcm:error", handler);
    });
  });

  describe("new event types", () => {
    it("can listen for host:auth-token events", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();
      const cleanup = onHostEvent("host:auth-token", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:auth-token",
          payload: { token: "jwt-token-here" },
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(messageEvent);

      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "host:auth-token",
          payload: { token: "jwt-token-here" },
        })
      );
      cleanup();
    });

    it("can listen for host:navigate events", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();
      const cleanup = onHostEvent("host:navigate", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:navigate",
          payload: { path: "/plan" },
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(messageEvent);

      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "host:navigate",
          payload: { path: "/plan" },
        })
      );
      cleanup();
    });
  });
});
