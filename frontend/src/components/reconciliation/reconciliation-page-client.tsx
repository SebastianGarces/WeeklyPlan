"use client";

import { useState, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { finalizeReconciliationAction } from "@/actions/plans";
import { ReconciliationSummaryMetrics } from "./reconciliation-summary-metrics";
import { ReconciliationProgress } from "./reconciliation-progress";
import { ReconciliationCard } from "./reconciliation-card";
import { ReconciliationReflection } from "./reconciliation-reflection";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface CommitData {
  id: string;
  title: string;
  description?: string | null;
  chessCategory?: string;
  effortSize?: string;
  priority: number;
  reconciliationStatus: string | null;
  reconciliationNotes: string | null;
  carryForward: boolean;
  carriedForwardFromId?: string | null;
  outcome?: {
    name: string;
    definingObjective?: {
      name: string;
      rallyCry?: { name: string } | null;
    } | null;
  } | null;
}

interface ReconciliationPageClientProps {
  planId: string;
  status: string;
  commits: CommitData[];
  isReconciling: boolean;
  reflectionNotes?: string | null;
}

const categoryOrder = ["strategic", "development", "operational"];
const categoryConfig: Record<string, { label: string; color: string }> = {
  strategic: { label: "Strategic", color: "bg-chess-strategic" },
  operational: { label: "Operational", color: "bg-chess-operational" },
  development: { label: "Development", color: "bg-chess-development" },
};

export function ReconciliationPageClient({
  planId,
  status,
  commits,
  isReconciling,
  reflectionNotes,
}: ReconciliationPageClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Track reconciliation statuses locally for live metric updates
  const [statusMap, setStatusMap] = useState<Record<string, string | null>>(
    () => {
      const map: Record<string, string | null> = {};
      for (const c of commits) {
        map[c.id] = c.reconciliationStatus;
      }
      return map;
    }
  );

  const handleStatusChange = useCallback((commitId: string, newStatus: string) => {
    setStatusMap((prev) => ({ ...prev, [commitId]: newStatus }));
  }, []);

  // Compute live metrics from statusMap
  const metrics = useMemo(() => {
    const statuses = Object.values(statusMap);
    const reviewedCount = statuses.filter((s) => s !== null).length;
    const totalCount = commits.length;
    const doneCount = statuses.filter((s) => s === "done").length;
    const partialCount = statuses.filter((s) => s === "partial").length;
    const notDoneCount = statuses.filter((s) => s === "not_done").length;
    const completionRate =
      totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

    const effortCounts = { S: 0, M: 0, L: 0 };
    const categorySplit = { strategic: 0, operational: 0, development: 0 };
    for (const c of commits) {
      const size = c.effortSize as "S" | "M" | "L";
      if (size in effortCounts) effortCounts[size]++;
      const cat = c.chessCategory as
        | "strategic"
        | "operational"
        | "development";
      if (cat in categorySplit) categorySplit[cat]++;
    }

    return {
      reviewedCount,
      totalCount,
      doneCount,
      partialCount,
      notDoneCount,
      completionRate,
      effortCounts,
      categorySplit,
    };
  }, [statusMap, commits]);

  const allReconciled =
    metrics.reviewedCount === metrics.totalCount && metrics.totalCount > 0;

  // Group commits by category
  const grouped = useMemo(() => {
    const map: Record<string, CommitData[]> = {};
    for (const commit of commits) {
      const cat = commit.chessCategory || "operational";
      if (!map[cat]) map[cat] = [];
      map[cat].push(commit);
    }
    return map;
  }, [commits]);

  async function handleFinalize() {
    setLoading(true);
    try {
      await finalizeReconciliationAction(planId);
      toast("Week finalized successfully", "success");
      router.push("/history");
    } catch (err: unknown) {
      toast(
        err instanceof Error ? err.message : "Failed to finalize",
        "error"
      );
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  }

  return (
    <div>
      {/* Summary Metrics */}
      <ReconciliationSummaryMetrics
        effortCounts={metrics.effortCounts}
        reviewedCount={metrics.reviewedCount}
        totalCount={metrics.totalCount}
        completionRate={metrics.completionRate}
        categorySplit={metrics.categorySplit}
      />

      {/* Progress */}
      <ReconciliationProgress
        reviewed={metrics.reviewedCount}
        total={metrics.totalCount}
        statusBreakdown={{
          done: metrics.doneCount,
          partial: metrics.partialCount,
          not_done: metrics.notDoneCount,
        }}
      />

      {/* Not reconciling/reconciled message */}
      {status !== "reconciling" && status !== "reconciled" && (
        <div className="mb-6 rounded-lg border border-border-default bg-bg-surface p-4 text-sm text-text-secondary">
          {status === "draft"
            ? "Lock your plan first, then start reconciliation to review your commits."
            : "Start reconciliation from the Plan Overview page to begin reviewing commits."}
        </div>
      )}

      {/* Category grouped cards */}
      {categoryOrder.map((cat) =>
        grouped[cat] ? (
          <div key={cat} className="mb-6">
            <div className="mb-3 flex items-center gap-2">
              <span
                className={cn(
                  "inline-block h-2.5 w-2.5 rounded-full",
                  categoryConfig[cat]?.color
                )}
              />
              <span className="text-sm font-semibold text-text-primary">
                {categoryConfig[cat]?.label}
              </span>
              <span className="text-xs text-text-muted">
                {grouped[cat].length} commits
              </span>
            </div>
            <div className="space-y-3">
              {grouped[cat].map((commit) => (
                <ReconciliationCard
                  key={commit.id}
                  commit={commit}
                  disabled={!isReconciling}
                  planStatus={status}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>
        ) : null
      )}

      {commits.length === 0 && (
        <p className="text-sm text-text-muted">No commits to reconcile.</p>
      )}

      {/* Reflection */}
      <ReconciliationReflection
        planId={planId}
        initialNotes={reflectionNotes ?? null}
        isReconciling={isReconciling}
      />

      {/* Finalize button */}
      {status === "reconciling" && (
        <div className="mt-6 flex justify-end">
          <Button
            onClick={() => setShowConfirm(true)}
            disabled={!allReconciled}
            loading={loading}
          >
            <Check size={16} />
            Finalize Week
          </Button>
        </div>
      )}

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleFinalize}
        title="Finalize Week?"
        description="Commits marked for carry-forward will be copied to next week."
        confirmLabel="Finalize Week"
        loading={loading}
      />
    </div>
  );
}
