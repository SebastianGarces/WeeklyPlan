"use client";

import { AlertTriangle } from "lucide-react";

interface ChronicCarryForwardItem {
  commitTitle: string;
  memberName: string;
  carryCount: number;
  outcomeId?: string;
  outcomeName?: string;
}

interface ChronicCarryForwardsProps {
  items: ChronicCarryForwardItem[];
}

export function ChronicCarryForwards({ items }: ChronicCarryForwardsProps) {
  return (
    <div className="mb-8">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        Chronic Carry-Forwards
      </h2>

      {items.length === 0 ? (
        <div className="rounded-lg border border-border-default bg-bg-primary p-6 text-center">
          <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-bg-surface">
            <AlertTriangle size={20} className="text-text-muted" />
          </div>
          <p className="text-sm text-text-secondary">
            No chronic carry-forwards this week
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map((item, index) => (
            <div
              key={index}
              className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 p-4 transition-colors hover:border-amber-300"
            >
              <div className="flex flex-col gap-1">
                <span className="text-sm font-semibold text-text-primary">
                  {item.commitTitle}
                </span>
                <span className="text-xs text-text-secondary">
                  {item.memberName}
                  {item.outcomeName && (
                    <span className="text-text-muted"> &middot; {item.outcomeName}</span>
                  )}
                </span>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                {item.carryCount}x
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
