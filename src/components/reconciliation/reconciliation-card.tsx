"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { reconcileCommit } from "@/actions/weekly-commits";
import { cn } from "@/lib/utils";
import { MessageSquare } from "lucide-react";

interface ReconciliationCardProps {
  commit: {
    id: string;
    title: string;
    priority: number;
    reconciliationStatus: string | null;
    reconciliationNotes: string | null;
    carryForward: boolean;
  };
}

const statusConfig = {
  done: { label: "Done", bg: "bg-status-reconciled-bg", border: "border-status-reconciled", text: "text-status-reconciled" },
  partial: { label: "Partial", bg: "bg-status-draft-bg", border: "border-status-draft", text: "text-status-draft" },
  not_done: { label: "Not Done", bg: "bg-status-carry-bg", border: "border-status-carry", text: "text-status-carry" },
};

export function ReconciliationCard({ commit }: ReconciliationCardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<string | null>(commit.reconciliationStatus);
  const [notes, setNotes] = useState(commit.reconciliationNotes || "");
  const [carry, setCarry] = useState(commit.carryForward);

  async function handleStatusChange(newStatus: "done" | "partial" | "not_done") {
    setStatus(newStatus);
    const newCarry = newStatus === "not_done" ? carry : false;
    try {
      await reconcileCommit(commit.id, {
        reconciliationStatus: newStatus,
        reconciliationNotes: notes || undefined,
        carryForward: newCarry,
      });
      router.refresh();
    } catch {
      // Revert on error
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
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge variant="priority">P{commit.priority}</Badge>
          <span className="text-sm font-semibold text-text-primary">{commit.title}</span>
        </div>
        {status && config && (
          <Badge variant={status === "done" ? "reconciled" : status === "not_done" ? "carry" : "draft"}>
            {config.label}
          </Badge>
        )}
      </div>

      {/* Status toggle */}
      {!status && (
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => handleStatusChange("done")}
            className="rounded-md border border-border-default px-3 py-1.5 text-sm text-text-primary hover:bg-status-reconciled-bg"
            aria-label="Done"
          >
            Done
          </button>
          <button
            onClick={() => handleStatusChange("partial")}
            className="rounded-md border border-border-default px-3 py-1.5 text-sm text-text-primary hover:bg-status-draft-bg"
            aria-label="Partial"
          >
            Partial
          </button>
          <button
            onClick={() => handleStatusChange("not_done")}
            className="rounded-md border border-border-default px-3 py-1.5 text-sm text-text-primary hover:bg-status-carry-bg"
            aria-label="Not Done"
          >
            Not Done
          </button>
        </div>
      )}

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
