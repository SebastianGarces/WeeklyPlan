"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { WeekNavigator } from "@/components/ui/week-navigator";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { CommitList } from "./commit-list";
import { DraggableCommitList } from "./draggable-commit-list";
import { lockPlanAction } from "@/actions/plans";
import type { CommitData } from "./commit-card";
import type { RcdoHierarchy } from "@/lib/api/types";
import { Plus, Lock, Sparkles } from "lucide-react";

import { AiSuggestionsPanel } from "./ai-suggestions-panel";
import { PlanHealthScore } from "./plan-health-score";

const CommitForm = dynamic(() =>
  import("./commit-form").then((mod) => mod.CommitForm)
);

interface CommitsPageClientProps {
  plan: {
    id: string;
    status: string;
    commits: CommitData[];
  };
  weekRange: string;
  statusVariant: "draft" | "locked" | "reconciling" | "reconciled";
  weekStart?: string;
  currentWeekStart?: string;
  rcdoHierarchy: RcdoHierarchy[];
}

export function CommitsPageClient({
  plan,
  weekRange,
  statusVariant,
  weekStart,
  currentWeekStart,
  rcdoHierarchy,
}: CommitsPageClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingCommit, setEditingCommit] = useState<CommitData | null>(null);
  const [showLockConfirm, setShowLockConfirm] = useState(false);
  const [lockLoading, setLockLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const isDraft = plan.status === "draft";

  async function handleLock() {
    setLockLoading(true);
    try {
      await lockPlanAction(plan.id);
      toast("Week locked successfully", "success");
      router.refresh();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to lock plan", "error");
    } finally {
      setLockLoading(false);
      setShowLockConfirm(false);
    }
  }

  function handleEdit(commit: CommitData) {
    setEditingCommit(commit);
    setShowForm(true);
  }

  function handleClose() {
    setShowForm(false);
    setEditingCommit(null);
  }

  const canLock = isDraft && plan.commits.length > 0 && plan.commits.every((c) => c.outcome);

  return (
    <div>
      <PageHeader
        title="Weekly Commits"
        subtitle={weekRange}
        badge={<Badge variant={statusVariant}>{statusVariant.toUpperCase()}</Badge>}
      >
        {isDraft && (
          <>
            <Button
              variant="secondary"
              onClick={() => setShowSuggestions((prev) => !prev)}
              size="md"
            >
              <Sparkles size={16} />
              Suggest Commits
            </Button>
            <Button onClick={() => setShowForm(true)} size="md">
              <Plus size={16} />
              Add Commit
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowLockConfirm(true)}
              disabled={!canLock}
              size="md"
              title={!canLock ? "All commits need RCDO links to lock" : undefined}
            >
              <Lock size={16} />
              Lock Week
            </Button>
          </>
        )}
      </PageHeader>

      {weekStart && currentWeekStart && (
        <WeekNavigator
          weekStart={weekStart}
          currentWeekStart={currentWeekStart}
          basePath="/commits"
        />
      )}

      {isDraft && showSuggestions && (
        <div className="mb-4">
          <AiSuggestionsPanel
            planId={plan.id}
            onCommitAdded={() => router.refresh()}
            autoFetch
          />
        </div>
      )}

      {isDraft && plan.commits.length > 0 && !canLock && (
        <div className="mb-4 flex items-center gap-2 rounded-md bg-status-draft-bg px-4 py-3 text-sm text-status-draft">
          <Lock size={14} className="shrink-0" />
          <span>
            <strong>{plan.commits.filter((c) => !c.outcome).length} commit{plan.commits.filter((c) => !c.outcome).length > 1 ? "s" : ""}</strong>{" "}
            missing RCDO links — assign an outcome to each commit before locking.
          </span>
        </div>
      )}

      {isDraft ? (
        <DraggableCommitList
          commits={plan.commits}
          planId={plan.id}
          onEditCommit={handleEdit}
        />
      ) : (
        <CommitList
          commits={plan.commits}
          isDraft={false}
          onEditCommit={handleEdit}
        />
      )}

      {isDraft && plan.commits.length > 0 && (
        <div className="mt-6">
          <PlanHealthScore planId={plan.id} />
        </div>
      )}

      <Modal isOpen={showForm} onClose={handleClose}>
        <CommitForm
          planId={plan.id}
          commit={editingCommit}
          onClose={handleClose}
          rcdoHierarchy={rcdoHierarchy}
        />
      </Modal>

      <ConfirmDialog
        isOpen={showLockConfirm}
        onClose={() => setShowLockConfirm(false)}
        onConfirm={handleLock}
        title="Lock Week?"
        description="Once locked, you can't add, edit, or remove commits."
        confirmLabel="Lock Week"
        loading={lockLoading}
      />
    </div>
  );
}
