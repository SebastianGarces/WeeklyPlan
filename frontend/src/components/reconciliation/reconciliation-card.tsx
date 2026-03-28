"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { reconcileCommitAction } from "@/actions/commits";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, MessageSquare, CornerDownRight } from "lucide-react";

interface ReconciliationCardProps {
  disabled?: boolean;
  planStatus?: string;
  onStatusChange?: (commitId: string, status: string) => void;
  commit: {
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
  };
}

const statusConfig = {
  done: {
    label: "Done",
    bg: "bg-status-reconciled-bg",
    border: "border-status-reconciled",
    text: "text-status-reconciled",
    activeBg: "bg-status-reconciled",
    activeText: "text-text-inverse",
  },
  partial: {
    label: "Partial",
    bg: "bg-status-draft-bg",
    border: "border-status-draft",
    text: "text-status-draft",
    activeBg: "bg-status-draft",
    activeText: "text-text-inverse",
  },
  not_done: {
    label: "Not Done",
    bg: "bg-status-carry-bg",
    border: "border-status-carry",
    text: "text-status-carry",
    activeBg: "bg-status-carry",
    activeText: "text-text-inverse",
  },
};

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

export function ReconciliationCard({
  commit,
  disabled,
  planStatus,
  onStatusChange,
}: ReconciliationCardProps) {
  const { toast } = useToast();
  const isFinalized = planStatus === "reconciled";
  const [status, setStatus] = useState<string | null>(
    commit.reconciliationStatus
  );
  const [notes, setNotes] = useState(commit.reconciliationNotes || "");
  const [carry, setCarry] = useState(commit.carryForward);

  async function handleStatusChange(
    newStatus: "done" | "partial" | "not_done"
  ) {
    if (disabled) {
      toast(
        planStatus === "reconciled"
          ? "This week has been finalized and cannot be changed"
          : "Lock your plan and start reconciliation first",
        "error"
      );
      return;
    }
    const prevStatus = status;
    setStatus(newStatus);
    onStatusChange?.(commit.id, newStatus);
    const newCarry =
      newStatus === "not_done" || newStatus === "partial" ? carry : false;
    try {
      await reconcileCommitAction(commit.id, {
        reconciliationStatus: newStatus,
        reconciliationNotes: notes || undefined,
        carryForward: newCarry,
      });
    } catch (err) {
      setStatus(prevStatus);
      toast(
        err instanceof Error ? err.message : "Failed to update status",
        "error"
      );
    }
  }

  async function handleNotesBlur() {
    if (!status) return;
    try {
      await reconcileCommitAction(commit.id, {
        reconciliationStatus: status as "done" | "partial" | "not_done",
        reconciliationNotes: notes || undefined,
        carryForward: carry,
      });
    } catch {
      // silent fail on notes
    }
  }

  async function handleCarryChange(checked: boolean) {
    setCarry(checked);
    if (!status) return;
    try {
      await reconcileCommitAction(commit.id, {
        reconciliationStatus: status as "done" | "partial" | "not_done",
        reconciliationNotes: notes || undefined,
        carryForward: checked,
      });
    } catch {
      setCarry(!checked);
    }
  }

  const config = status
    ? statusConfig[status as keyof typeof statusConfig]
    : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "rounded-lg border transition-colors",
        config
          ? `${config.bg} ${config.border}`
          : "border-border-default bg-bg-primary"
      )}
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* ── Left: Planned (read-only snapshot) ── */}
        <div className="p-5">
          <span className="mb-3 block text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Planned
          </span>

          {/* Priority + Title */}
          <div className="flex items-start gap-2">
            <Badge variant="priority">P{commit.priority}</Badge>
            <span className="text-sm font-semibold text-text-primary">
              {commit.title}
            </span>
          </div>

          {/* Description */}
          {commit.description && (
            <p className="mt-2 text-sm text-text-secondary line-clamp-2">
              {commit.description}
            </p>
          )}

          {/* Badges row: chess category + effort */}
          <div className="mt-3 flex items-center gap-2">
            {commit.chessCategory && (
              <Badge
                variant={
                  commit.chessCategory as
                    | "strategic"
                    | "operational"
                    | "development"
                }
              >
                {categoryLabels[commit.chessCategory] || commit.chessCategory}
              </Badge>
            )}
            {commit.effortSize && (
              <Badge variant="effort">{commit.effortSize}</Badge>
            )}
          </div>

          {/* RCDO breadcrumb */}
          {commit.outcome && commit.outcome.definingObjective && (
            <div className="mt-3 flex items-center gap-1 text-xs text-text-muted">
              {commit.outcome.definingObjective.rallyCry && (
                <>
                  <span>{commit.outcome.definingObjective.rallyCry.name}</span>
                  <ChevronRight size={12} />
                </>
              )}
              <span>{commit.outcome.definingObjective.name}</span>
              <ChevronRight size={12} />
              <span className="text-accent-primary">
                {commit.outcome.name}
              </span>
            </div>
          )}
        </div>

        {/* ── Vertical Divider (visible md+) ── */}
        <div className="hidden md:block border-l border-border-default" />

        {/* ── Right: Actual (interactive) ── */}
        <div className="border-t border-border-default p-5 md:border-t-0">
          <span className="mb-3 block text-[10px] font-bold uppercase tracking-wider text-text-muted">
            Actual
          </span>

          {/* Status toggle */}
          <div className="flex gap-2">
            {(["done", "partial", "not_done"] as const).map((s) => {
              const cfg = statusConfig[s];
              const isActive = status === s;
              if (isFinalized && !isActive) return null;
              return (
                <button
                  key={s}
                  onClick={() => !isFinalized && handleStatusChange(s)}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-sm font-medium transition-colors",
                    isActive
                      ? `${cfg.activeBg} ${cfg.activeText} border-transparent`
                      : `border-border-default text-text-primary hover:${cfg.bg}`,
                    isFinalized && "cursor-default"
                  )}
                  aria-label={cfg.label}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>

          {/* Notes */}
          <AnimatePresence>
            {status && isFinalized && notes && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex items-start gap-2 overflow-hidden"
              >
                <MessageSquare
                  size={14}
                  className="mt-1 shrink-0 text-text-muted"
                />
                <p className="text-sm text-text-secondary">{notes}</p>
              </motion.div>
            )}
            {status && !isFinalized && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 flex items-start gap-2 overflow-hidden"
              >
                <MessageSquare
                  size={14}
                  className="mt-2 shrink-0 text-text-muted"
                />
                <Textarea
                  placeholder="Add reconciliation notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={handleNotesBlur}
                  className="min-h-[60px]"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Carry forward */}
          <AnimatePresence>
            {status &&
              (status === "not_done" || status === "partial") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 flex items-center gap-2 overflow-hidden"
                >
                  <CornerDownRight
                    size={14}
                    className="shrink-0 text-text-muted"
                  />
                  <input
                    type="checkbox"
                    id={`carry-${commit.id}`}
                    checked={carry}
                    disabled={isFinalized}
                    onChange={(e) => handleCarryChange(e.target.checked)}
                    className="h-4 w-4 rounded border-border-default text-accent-primary"
                  />
                  <label
                    htmlFor={`carry-${commit.id}`}
                    className="text-sm text-text-primary"
                  >
                    Carry forward to next week
                  </label>
                </motion.div>
              )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
