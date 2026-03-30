"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dropdown } from "@/components/ui/dropdown";
import { Modal } from "@/components/ui/modal";
import { RcdoSelector } from "./rcdo-selector";
import { useToast } from "@/components/ui/toast";
import { createCommitAction, updateCommitAction, deleteCommitAction } from "@/actions/commits";
import type { RcdoHierarchy } from "@/lib/api/types";
import { ChevronRight, Trash2 } from "lucide-react";
import type { CommitData } from "./commit-card";

interface CommitFormProps {
  planId: string;
  commit: CommitData | null;
  onClose: () => void;
  rcdoHierarchy: RcdoHierarchy[];
}

const categoryOptions = [
  { value: "strategic", label: "Strategic" },
  { value: "operational", label: "Operational" },
  { value: "development", label: "Development" },
];

const effortOptions = [
  { value: "S", label: "Small (S)" },
  { value: "M", label: "Medium (M)" },
  { value: "L", label: "Large (L)" },
];

export function CommitForm({ planId, commit, onClose, rcdoHierarchy }: CommitFormProps) {
  const { toast } = useToast();
  const isEdit = !!commit;

  const [title, setTitle] = useState(commit?.title || "");
  const [description, setDescription] = useState(commit?.description || "");
  const [chessCategory, setChessCategory] = useState<"strategic" | "operational" | "development">(commit?.chessCategory || "operational");
  const [effortSize, setEffortSize] = useState<"S" | "M" | "L">(commit?.effortSize || "M");
  const [outcomeId, setOutcomeId] = useState<string | undefined>(commit?.outcome?.id);
  const [outcomePath, setOutcomePath] = useState<{ rcName: string; doName: string; outcomeName: string } | null>(
    commit?.outcome
      ? {
          rcName: commit.outcome.definingObjective.rallyCry.name,
          doName: commit.outcome.definingObjective.name,
          outcomeName: commit.outcome.name,
        }
      : null
  );
  const [showRcdo, setShowRcdo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);

    try {
      if (isEdit) {
        await updateCommitAction(commit.id, {
          title,
          description: description || undefined,
          outcomeId,
          chessCategory: chessCategory as "strategic" | "operational" | "development",
          effortSize: effortSize as "S" | "M" | "L",
        });
      } else {
        await createCommitAction({
          weeklyPlanId: planId,
          title,
          description: description || undefined,
          outcomeId,
          chessCategory: chessCategory as "strategic" | "operational" | "development",
          effortSize: effortSize as "S" | "M" | "L",
        });
      }
      onClose();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to save commit", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!commit) return;
    setLoading(true);
    try {
      await deleteCommitAction(commit.id);
      onClose();
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to delete", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 className="mb-4 text-lg font-bold text-text-primary">
        {isEdit ? "Edit Commit" : "Add Commit"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="mb-1 block text-sm font-medium text-text-primary">
            Title
          </label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What are you committing to this week?"
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-sm font-medium text-text-primary">
            Description
          </label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional details..."
          />
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="text-sm font-medium text-text-primary">
              RCDO Link
            </label>
            {outcomePath && (
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowRcdo(true)}>
                Change
              </Button>
            )}
          </div>
          {outcomePath ? (
            <div className="rounded-md border border-border-default px-3 py-2 text-xs">
              <div className="text-text-muted">{outcomePath.rcName}</div>
              <div className="flex items-center gap-1 pl-2 pt-1 text-text-muted">
                <ChevronRight size={10} className="shrink-0" />
                <span>{outcomePath.doName}</span>
              </div>
              <div className="flex items-center gap-1 pl-4 pt-1 text-accent-primary font-medium">
                <ChevronRight size={10} className="shrink-0" />
                <span>{outcomePath.outcomeName}</span>
              </div>
            </div>
          ) : (
            <Button type="button" variant="outline" size="sm" onClick={() => setShowRcdo(true)}>
              Link to RCDO
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-text-primary">
              Category
            </label>
            <Dropdown
              options={categoryOptions}
              value={chessCategory}
              onChange={(e) => setChessCategory(e.target.value as "strategic" | "operational" | "development")}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-text-primary">
              Effort
            </label>
            <Dropdown
              options={effortOptions}
              value={effortSize}
              onChange={(e) => setEffortSize(e.target.value as "S" | "M" | "L")}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          {isEdit && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 size={14} />
              Delete
            </Button>
          )}
          <div className={`flex gap-2 ${!isEdit ? "ml-auto" : ""}`}>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {isEdit ? "Update Commit" : "Add Commit"}
            </Button>
          </div>
        </div>
      </form>

      <Modal isOpen={showRcdo} onClose={() => setShowRcdo(false)} className="max-w-md">
        <RcdoSelector
          hierarchy={rcdoHierarchy}
          selectedOutcomeId={outcomeId}
          onSelect={(id, path) => {
            setOutcomeId(id);
            setOutcomePath(path);
            setShowRcdo(false);
          }}
          onClose={() => setShowRcdo(false)}
        />
      </Modal>

      <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)}>
        <div className="text-center">
          <h3 className="text-lg font-bold text-text-primary">Delete Commit?</h3>
          <p className="mt-2 text-sm text-text-secondary">
            This action cannot be undone.
          </p>
          <div className="mt-4 flex justify-center gap-3">
            <Button variant="ghost" onClick={() => setShowDeleteConfirm(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete} disabled={loading}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
