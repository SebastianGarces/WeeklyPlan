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
import { lockWeeklyPlan } from "@/actions/weekly-plans";
import type { CommitData } from "./commit-card";
import type { RcdoTree } from "@/actions/rcdo";
import { Plus, Lock } from "lucide-react";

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
  rcdoHierarchy: RcdoTree[];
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
  const isDraft = plan.status === "draft";

  async function handleLock() {
    setLockLoading(true);
    try {
      await lockWeeklyPlan(plan.id);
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

      <CommitList
        commits={plan.commits}
        isDraft={isDraft}
        onEditCommit={handleEdit}
      />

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
