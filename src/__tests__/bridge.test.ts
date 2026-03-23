import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("Bridge", () => {
  let originalWindow: typeof globalThis.window;

  beforeEach(() => {
    vi.resetModules();
  });

  describe("emitToHost", () => {
    it("sends postMessage to parent when in iframe", async () => {
      const mockPostMessage = vi.fn();
      // Simulate iframe: window.parent !== window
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
          source: "wcm",
          payload: { path: "/commits" },
        }),
        "*"
      );

      // Restore
      Object.defineProperty(window, "parent", {
        value: window,
        writable: true,
        configurable: true,
      });
    });

    it("dispatches CustomEvent on window", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:action-complete", handler);

      const { emitToHost } = await import("@/lib/bridge");
      emitToHost("wcm:action-complete", { action: "lock" });

      expect(handler).toHaveBeenCalled();
      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.type).toBe("wcm:action-complete");
      expect(event.detail.payload).toEqual({ action: "lock" });

      window.removeEventListener("wcm-bridge:wcm:action-complete", handler);
    });

    it("includes timestamp in event", async () => {
      const handler = vi.fn();
      window.addEventListener("wcm-bridge:wcm:navigate", handler);

      const { emitToHost } = await import("@/lib/bridge");
      emitToHost("wcm:navigate");

      const event = handler.mock.calls[0][0] as CustomEvent;
      expect(event.detail.timestamp).toBeGreaterThan(0);

      window.removeEventListener("wcm-bridge:wcm:navigate", handler);
    });
  });

  describe("onHostEvent", () => {
    it("listens for postMessage events", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();

      const cleanup = onHostEvent("host:theme-change", handler);

      // Simulate postMessage from host
      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:theme-change",
          payload: { theme: "dark" },
          source: "host",
          timestamp: Date.now(),
        },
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

    it("listens for CustomEvent events", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();

      const cleanup = onHostEvent("host:session-update", handler);

      // Simulate CustomEvent from host (proxy mode)
      const customEvent = new CustomEvent("wcm-bridge:host:session-update", {
        detail: {
          type: "host:session-update",
          payload: { userId: "new-user" },
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(customEvent);

      expect(handler).toHaveBeenCalledWith(
        expect.objectContaining({
          type: "host:session-update",
        })
      );

      cleanup();
    });

    it("cleanup function removes listeners", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();

      const cleanup = onHostEvent("host:theme-change", handler);
      cleanup();

      // Event after cleanup should not trigger handler
      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:theme-change",
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(messageEvent);

      expect(handler).not.toHaveBeenCalled();
    });

    it("ignores postMessage events with wrong channel", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();

      const cleanup = onHostEvent("host:theme-change", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "some-other-channel:",
          type: "host:theme-change",
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(messageEvent);

      expect(handler).not.toHaveBeenCalled();

      cleanup();
    });

    it("ignores postMessage events with wrong type", async () => {
      const { onHostEvent } = await import("@/lib/bridge");
      const handler = vi.fn();

      const cleanup = onHostEvent("host:theme-change", handler);

      const messageEvent = new MessageEvent("message", {
        data: {
          channel: "wcm-bridge:",
          type: "host:session-update",
          source: "host",
          timestamp: Date.now(),
        },
      });
      window.dispatchEvent(messageEvent);

      expect(handler).not.toHaveBeenCalled();

      cleanup();
    });
  });
});
