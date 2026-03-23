"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ChevronRight } from "lucide-react";
import { formatWeekRange } from "@/lib/week";

interface WeekCardProps {
  week: {
    id: string;
    weekStartDate: string;
    status: string;
    commitCount: number;
    completionPercentage: number;
    alignmentPercentage: number;
    summary: string;
  };
  isCurrentWeek: boolean;
}

const statusRoutes: Record<string, string> = {
  draft: "/commits",
  locked: "/plan",
  reconciling: "/reconciliation",
  reconciled: "/history",
};

export function WeekCard({ week, isCurrentWeek }: WeekCardProps) {
  const router = useRouter();

  function handleClick() {
    if (week.status === "reconciled") {
      // Navigate to detailed history view
      router.push(`/history/${week.weekStartDate}`);
    } else {
      // Navigate to the appropriate page with week param
      const route = statusRoutes[week.status] || "/history";
      router.push(`${route}?week=${week.weekStartDate}`);
    }
  }

  const statusVariant = isCurrentWeek
    ? "draft"
    : (week.status as "draft" | "locked" | "reconciling" | "reconciled");
  const statusLabel = isCurrentWeek ? "Current" : week.status.toUpperCase();

  return (
    <div
      onClick={handleClick}
      className="flex cursor-pointer items-center justify-between rounded-lg border border-border-default bg-bg-primary p-5 transition-colors hover:border-border-strong"
    >
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className="text-base font-semibold text-text-primary">
            {formatWeekRange(week.weekStartDate)}
          </span>
          <Badge variant={statusVariant}>{statusLabel}</Badge>
        </div>
        <p className="mt-1 text-sm text-text-secondary">{week.summary}</p>
      </div>

      {week.status === "reconciled" && (
        <div className="flex items-center gap-4">
          <div className="w-32">
            <ProgressBar
              value={week.completionPercentage}
              color={
                week.completionPercentage === 100
                  ? "bg-status-reconciled"
                  : "bg-accent-primary"
              }
            />
          </div>
          <span className="text-sm font-medium text-text-primary">
            {week.completionPercentage}%
          </span>
        </div>
      )}

      <ChevronRight size={18} className="ml-4 text-text-muted" />
    </div>
  );
}
