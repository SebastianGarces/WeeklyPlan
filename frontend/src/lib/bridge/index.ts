import type { BridgeEvent, BridgeEventType } from "./types";

const WCM_PREFIX = "wcm-bridge:";

export function emitToHost(
  type: BridgeEventType,
  payload?: Record<string, unknown>
) {
  const event: BridgeEvent = {
    type,
    payload,
    source: "wcm",
    timestamp: Date.now(),
  };

  // Determine target origin for postMessage
  const targetOrigin =
    typeof window !== "undefined"
      ? process.env.NEXT_PUBLIC_PA_HOST_ORIGIN || "*"
      : "*";

  // Try postMessage (for iframe mode)
  if (typeof window !== "undefined" && window.parent !== window) {
    window.parent.postMessage({ ...event, channel: WCM_PREFIX }, targetOrigin);
  }

  // Also dispatch as CustomEvent (for proxy/same-origin mode)
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(WCM_PREFIX + type, { detail: event })
    );
  }
}

export function onHostEvent(
  type: BridgeEventType,
  handler: (event: BridgeEvent) => void
): () => void {
  if (typeof window === "undefined") return () => {};

  // Listen for postMessage (iframe)
  const messageHandler = (e: MessageEvent) => {
    // Validate origin if PA_HOST_ORIGIN is configured
    const allowedOrigin = process.env.NEXT_PUBLIC_PA_HOST_ORIGIN;
    if (allowedOrigin && e.origin !== allowedOrigin) return;

    if (e.data?.channel === WCM_PREFIX && e.data?.type === type) {
      handler(e.data as BridgeEvent);
    }
  };
  window.addEventListener("message", messageHandler);

  // Listen for CustomEvent (proxy)
  const customHandler = (e: Event) => {
    handler((e as CustomEvent).detail as BridgeEvent);
  };
  window.addEventListener(WCM_PREFIX + type, customHandler);

  // Cleanup function
  return () => {
    window.removeEventListener("message", messageHandler);
    window.removeEventListener(WCM_PREFIX + type, customHandler);
  };
}

export function emitReady() {
  emitToHost("wcm:ready", { version: "0.1.0" });
}

export function emitResize(height: number) {
  emitToHost("wcm:resize", { height });
}

export function emitRouteChange(path: string) {
  emitToHost("wcm:route-change", { path });
}

export function emitError(error: string) {
  emitToHost("wcm:error", { error });
}
