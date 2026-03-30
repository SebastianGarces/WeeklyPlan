"use client";

import { useState, useTransition } from "react";
import { toggleSubscriptionAction } from "@/actions/report";
import { Mail } from "lucide-react";

interface ReportEmailToggleProps {
  initialSubscribed: boolean;
}

export function ReportEmailToggle({ initialSubscribed }: ReportEmailToggleProps) {
  const [subscribed, setSubscribed] = useState(initialSubscribed);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    const next = !subscribed;
    setSubscribed(next);
    startTransition(async () => {
      try {
        await toggleSubscriptionAction(next);
      } catch {
        // Revert on failure
        setSubscribed(!next);
      }
    });
  }

  return (
    <div data-print-hide className="flex items-center gap-2.5">
      <Mail size={16} className="text-text-secondary" />
      <span className="text-sm text-text-secondary">Weekly email</span>
      <button
        onClick={handleToggle}
        disabled={isPending}
        role="switch"
        aria-checked={subscribed}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          subscribed ? "bg-accent-primary" : "bg-border-default"
        } ${isPending ? "opacity-50" : ""}`}
      >
        <span
          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${
            subscribed ? "translate-x-[18px]" : "translate-x-[3px]"
          }`}
        />
      </button>
    </div>
  );
}
