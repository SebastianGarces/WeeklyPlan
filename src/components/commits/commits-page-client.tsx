"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { CommitList } from "./commit-list";
import { CommitForm } from "./commit-form";
import { lockWeeklyPlan } from "@/actions/weekly-plans";
import type { CommitData } from "./commit-card";
import { Plus, Lock } from "lucide-react";

interface CommitsPageClientProps {
  plan: {
    id: string;
    status: string;
    commits: CommitData[];
  };
}

export function CommitsPageClient({ plan }: CommitsPageClientProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingCommit, setEditingCommit] = useState<CommitData | null>(null);
  const isDraft = plan.status === "draft";

  async function handleLock() {
    try {
      await lockWeeklyPlan(plan.id);
      router.refresh();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to lock plan");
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
    <>
      {isDraft && (
        <div className="flex items-center gap-3">
          <Button onClick={() => setShowForm(true)} size="md">
            <Plus size={16} />
            Add Commit
          </Button>
          <Button
            variant="outline"
            onClick={handleLock}
            disabled={!canLock}
            size="md"
          >
            <Lock size={16} />
            Lock Week
          </Button>
        </div>
      )}

      <div className="mt-6">
        <CommitList
          commits={plan.commits}
          isDraft={isDraft}
          onEditCommit={handleEdit}
        />
      </div>

      <Modal isOpen={showForm} onClose={handleClose}>
        <CommitForm
          planId={plan.id}
          commit={editingCommit}
          onClose={handleClose}
        />
      </Modal>
    </>
  );
}
