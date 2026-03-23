"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { reconcileCommit } from "@/actions/weekly-commits";
import { cn } from "@/lib/utils";
import { MessageSquare, ChevronRight } from "lucide-react";

interface ReconciliationCardProps {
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
      definingObjective: {
        name: string;
        rallyCry: { name: string };
      };
    } | null;
  };
}

const statusConfig = {
  done: { label: "Done", bg: "bg-status-reconciled-bg", border: "border-status-reconciled", text: "text-status-reconciled", activeBg: "bg-status-reconciled", activeText: "text-text-inverse" },
  partial: { label: "Partial", bg: "bg-status-draft-bg", border: "border-status-draft", text: "text-status-draft", activeBg: "bg-status-draft", activeText: "text-text-inverse" },
  not_done: { label: "Not Done", bg: "bg-status-carry-bg", border: "border-status-carry", text: "text-status-carry", activeBg: "bg-status-carry", activeText: "text-text-inverse" },
};

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

export function ReconciliationCard({ commit }: ReconciliationCardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(commit.reconciliationStatus);
  const [notes, setNotes] = useState(commit.reconciliationNotes || "");
  const [carry, setCarry] = useState(commit.carryForward);

  async function handleStatusChange(newStatus: "done" | "partial" | "not_done") {
    setStatus(newStatus);
    const newCarry = newStatus === "not_done" || newStatus === "partial" ? carry : false;
    try {
      await reconcileCommit(commit.id, {
        reconciliationStatus: newStatus,
        reconciliationNotes: notes || undefined,
        carryForward: newCarry,
      });
      router.refresh();
    } catch {
      setStatus(commit.reconciliationStatus);
    }
  }

  async function handleNotesBlur() {
    if (!status) return;
    try {
      await reconcileCommit(commit.id, {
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
      await reconcileCommit(commit.id, {
        reconciliationStatus: status as "done" | "partial" | "not_done",
        reconciliationNotes: notes || undefined,
        carryForward: checked,
      });
      router.refresh();
    } catch {
      setCarry(!checked);
    }
  }

  const config = status ? statusConfig[status as keyof typeof statusConfig] : null;

  return (
    <div
      className={cn(
        "rounded-lg border p-5 transition-colors",
        config ? `${config.bg} ${config.border}` : "border-border-default bg-bg-primary"
      )}
    >
      {/* Header row: Priority + Title + Chess Category + Effort */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="priority">P{commit.priority}</Badge>
          <span className="text-sm font-semibold text-text-primary">{commit.title}</span>
        </div>
        <div className="flex items-center gap-2">
          {commit.chessCategory && (
            <Badge variant={commit.chessCategory as "strategic" | "operational" | "development"}>
              {categoryLabels[commit.chessCategory] || commit.chessCategory}
            </Badge>
          )}
          {commit.effortSize && (
            <Badge variant="effort">{commit.effortSize}</Badge>
          )}
        </div>
      </div>

      {/* RCDO breadcrumb */}
      {commit.outcome && (
        <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
          <span>{commit.outcome.definingObjective.rallyCry.name}</span>
          <ChevronRight size={12} />
          <span>{commit.outcome.definingObjective.name}</span>
          <ChevronRight size={12} />
          <span className="text-accent-primary">{commit.outcome.name}</span>
        </div>
      )}

      {/* Description */}
      {commit.description && (
        <p className="mt-2 text-sm text-text-secondary line-clamp-2">
          {commit.description}
        </p>
      )}

      {/* Status toggle - ALWAYS visible */}
      <div className="mt-3 flex gap-2">
        {(["done", "partial", "not_done"] as const).map((s) => {
          const cfg = statusConfig[s];
          const isActive = status === s;
          return (
            <button
              key={s}
              onClick={() => handleStatusChange(s)}
              className={cn(
                "rounded-md border px-3 py-1.5 text-sm transition-colors",
                isActive
                  ? `${cfg.activeBg} ${cfg.activeText} border-transparent`
                  : `border-border-default text-text-primary hover:${cfg.bg}`
              )}
              aria-label={cfg.label}
            >
              {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Notes */}
      {status && (
        <div className="mt-3 flex items-start gap-2">
          <MessageSquare size={14} className="mt-2 text-text-muted" />
          <Textarea
            placeholder="Add reconciliation notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={handleNotesBlur}
            className="min-h-[60px]"
          />
        </div>
      )}

      {/* Carry forward */}
      {status && (status === "not_done" || status === "partial") && (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            id={`carry-${commit.id}`}
            checked={carry}
            onChange={(e) => handleCarryChange(e.target.checked)}
            className="h-4 w-4 rounded border-border-default text-accent-primary"
          />
          <label htmlFor={`carry-${commit.id}`} className="text-sm text-text-primary">
            Carry forward to next week
          </label>
        </div>
      )}
    </div>
  );
}
