"use client";

import { ToastProvider } from "@/components/ui/toast";
import { BridgeProvider } from "@/lib/bridge/provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <BridgeProvider>{children}</BridgeProvider>
    </ToastProvider>
  );
}
