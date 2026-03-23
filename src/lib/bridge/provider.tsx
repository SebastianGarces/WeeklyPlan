"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { emitToHost, onHostEvent } from ".";
import type { BridgeEventType } from "./types";

interface BridgeContextType {
  emit: typeof emitToHost;
  on: typeof onHostEvent;
}

const BridgeContext = createContext<BridgeContextType>({
  emit: emitToHost,
  on: onHostEvent,
});

export function BridgeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Listen for session updates from host
    const cleanup = onHostEvent("host:session-update", () => {
      // Trigger a page refresh to pick up new session
      window.location.reload();
    });
    return cleanup;
  }, []);

  return (
    <BridgeContext.Provider value={{ emit: emitToHost, on: onHostEvent }}>
      {children}
    </BridgeContext.Provider>
  );
}

export function useBridge() {
  return useContext(BridgeContext);
}
