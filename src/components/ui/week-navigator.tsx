"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  formatWeekRange,
  getPreviousWeekStart,
  getNextWeekStart,
} from "@/lib/week";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface WeekNavigatorProps {
  weekStart: string;
  currentWeekStart: string;
  basePath: string;
}

export function WeekNavigator({
  weekStart,
  currentWeekStart,
  basePath,
}: WeekNavigatorProps) {
  const prevWeek = getPreviousWeekStart(weekStart);
  const nextWeek = getNextWeekStart(weekStart);
  const isCurrent = weekStart === currentWeekStart;

  return (
    <div className="mb-6 flex items-center gap-3 text-sm">
      <Link
        href={`${basePath}?week=${prevWeek}`}
        aria-label="Previous week"
        className="rounded-md p-1 text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-colors"
      >
        <ChevronLeft size={18} />
      </Link>

      <span className="font-medium text-text-primary">
        {formatWeekRange(weekStart)}
      </span>

      {isCurrent && (
        <Badge variant="locked">Current Week</Badge>
      )}

      <Link
        href={`${basePath}?week=${nextWeek}`}
        aria-label="Next week"
        className="rounded-md p-1 text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-colors"
      >
        <ChevronRight size={18} />
      </Link>
    </div>
  );
}
