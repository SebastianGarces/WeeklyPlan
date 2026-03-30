"use client";

import { useState } from "react";
import { WeekCard } from "@/components/history/week-card";
import { Button } from "@/components/ui/button";

interface WeekData {
  id: string;
  weekStartDate: string;
  status: string;
  commitCount: number;
  completionPercentage: number;
  alignmentPercentage: number;
  summary: string;
}

interface HistoryWeekListProps {
  weeks: WeekData[];
  currentWeek: string;
}

const PAGE_SIZE = 10;

export function HistoryWeekList({ weeks, currentWeek }: HistoryWeekListProps) {
  const [page, setPage] = useState(0);

  const pageWeeks = weeks.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(weeks.length / PAGE_SIZE);

  return (
    <div>
      <div className="space-y-3">
        {pageWeeks.map((week) => (
          <WeekCard
            key={week.id}
            week={week}
            isCurrentWeek={week.weekStartDate === currentWeek}
          />
        ))}
      </div>

      {weeks.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p - 1)}
            disabled={page === 0}
          >
            Previous
          </Button>
          <span className="text-sm text-text-secondary">
            Page {page + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={(page + 1) * PAGE_SIZE >= weeks.length}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
