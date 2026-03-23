"use client";

import { SessionProvider } from "next-auth/react";
import { ToastProvider } from "@/components/ui/toast";
import { BridgeProvider } from "@/lib/bridge/provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ToastProvider>
        <BridgeProvider>{children}</BridgeProvider>
      </ToastProvider>
    </SessionProvider>
  );
}
