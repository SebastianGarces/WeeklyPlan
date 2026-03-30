"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  emitToHost,
  onHostEvent,
  emitReady,
  emitResize,
  emitRouteChange,
} from ".";
import type { BridgeEvent } from "./types";

interface BridgeContextType {
  emit: typeof emitToHost;
  on: typeof onHostEvent;
}

const BridgeContext = createContext<BridgeContextType>({
  emit: emitToHost,
  on: onHostEvent,
});

export function BridgeProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lastPathRef = useRef(pathname);

  // Emit ready on mount
  useEffect(() => {
    emitReady();
  }, []);

  // Handle host:auth-token
  useEffect(() => {
    return onHostEvent("host:auth-token", async (event: BridgeEvent) => {
      const token = event.payload?.token as string;
      if (!token) return;

      try {
        await fetch("/api/auth/inject", {
          method: "POST",
          headers: { "X-PA-Auth-Token": token },
        });
        router.refresh();
      } catch (err) {
        console.error("Auth injection failed:", err);
      }
    });
  }, [router]);

  // Handle host:navigate
  useEffect(() => {
    return onHostEvent("host:navigate", (event: BridgeEvent) => {
      const path = event.payload?.path as string;
      if (path) router.push(path);
    });
  }, [router]);

  // Handle host:session-update (existing behavior)
  useEffect(() => {
    return onHostEvent("host:session-update", () => {
      window.location.reload();
    });
  }, []);

  // ResizeObserver for auto-sizing
  useEffect(() => {
    if (typeof window === "undefined") return;

    const observer = new ResizeObserver(() => {
      emitResize(document.body.scrollHeight);
    });
    observer.observe(document.body);

    // Initial emit
    emitResize(document.body.scrollHeight);

    return () => observer.disconnect();
  }, []);

  // Route change detection
  useEffect(() => {
    if (pathname !== lastPathRef.current) {
      lastPathRef.current = pathname;
      emitRouteChange(pathname);
    }
  }, [pathname]);

  return (
    <BridgeContext.Provider value={{ emit: emitToHost, on: onHostEvent }}>
      {children}
    </BridgeContext.Provider>
  );
}

export function useBridge() {
  return useContext(BridgeContext);
}
