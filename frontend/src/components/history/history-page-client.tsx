"use client";

import { useState, useCallback, useEffect } from "react";
import { fetchDiffAction } from "@/actions/plans";
import { WeekCard } from "@/components/history/week-card";
import { WeekDiffView } from "@/components/history/week-diff-view";
import { Button } from "@/components/ui/button";
import { GitCompareArrows, Loader2 } from "lucide-react";
import type { PlanSummary, WeekDiff } from "@/lib/api/types";

interface HistoryPageClientProps {
  weeks: PlanSummary[];
  currentWeek: string;
}

const PAGE_SIZE = 10;

export function HistoryPageClient({ weeks, currentWeek }: HistoryPageClientProps) {
  const [compareMode, setCompareMode] = useState(false);
  const [selectedWeeks, setSelectedWeeks] = useState<string[]>([]);
  const [diff, setDiff] = useState<WeekDiff | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);

  const pageWeeks = weeks.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(weeks.length / PAGE_SIZE);

  const handleToggleCompare = useCallback(() => {
    setCompareMode((prev) => !prev);
    setSelectedWeeks([]);
    setDiff(null);
  }, []);

  const handleToggleWeek = useCallback(
    async (weekStartDate: string) => {
      setSelectedWeeks((prev) => {
        if (prev.includes(weekStartDate)) {
          return prev.filter((w) => w !== weekStartDate);
        }
        if (prev.length >= 2) {
          return [prev[1], weekStartDate];
        }
        return [...prev, weekStartDate];
      });
    },
    []
  );

  // Load diff when two weeks are selected
  const loadDiff = useCallback(async (weekA: string, weekB: string) => {
    setLoading(true);
    try {
      const [older, newer] = [weekA, weekB].sort();
      const result = await fetchDiffAction(older, newer);
      setDiff(result);
    } catch {
      setDiff(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Trigger diff when 2 weeks are selected
  useEffect(() => {
    if (selectedWeeks.length === 2 && !diff && !loading) {
      loadDiff(selectedWeeks[0], selectedWeeks[1]);
    }
  }, [selectedWeeks, diff, loading, loadDiff]);

  const handleCloseDiff = useCallback(() => {
    setDiff(null);
    setSelectedWeeks([]);
  }, []);

  if (diff && !loading) {
    return <WeekDiffView diff={diff} onClose={handleCloseDiff} />;
  }

  return (
    <div>
      {/* Compare mode toggle */}
      <div className="flex items-center justify-end mb-4">
        <Button
          variant={compareMode ? "primary" : "outline"}
          size="sm"
          onClick={handleToggleCompare}
          aria-label={compareMode ? "Exit compare mode" : "Compare weeks"}
        >
          <GitCompareArrows size={14} />
          {compareMode ? "Cancel Compare" : "Compare"}
        </Button>
      </div>

      {compareMode && selectedWeeks.length > 0 && selectedWeeks.length < 2 && (
        <p className="mb-3 text-sm text-text-secondary">
          Select one more week to compare.
        </p>
      )}

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 size={20} className="animate-spin text-accent-primary mr-2" />
          <span className="text-sm text-text-secondary">Loading comparison...</span>
        </div>
      )}

      {!loading && (
        <>
          <div className="space-y-3">
            {pageWeeks.map((week) => (
              <div key={week.id} className="flex items-center gap-3">
                {compareMode && (
                  <input
                    type="checkbox"
                    checked={selectedWeeks.includes(week.weekStartDate)}
                    onChange={() => handleToggleWeek(week.weekStartDate)}
                    className="h-4 w-4 rounded border-border-default text-accent-primary accent-accent-primary"
                  />
                )}
                <div className="flex-1">
                  <WeekCard
                    week={week}
                    isCurrentWeek={week.weekStartDate === currentWeek}
                  />
                </div>
              </div>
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
        </>
      )}
    </div>
  );
}
