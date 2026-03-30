"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Trash2,
  Plus,
  Flag,
  Crosshair,
  CircleDot,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RcdoFormModal } from "./rcdo-form-modal";
import { RcdoDeleteDialog } from "./rcdo-delete-dialog";

interface Outcome {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  definingObjectiveId: string;
}

interface DefiningObjective {
  id: string;
  name: string;
  description: string | null;
  sortOrder: number;
  rallyCryId: string;
  outcomes: Outcome[];
}

interface RallyCry {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
  definingObjectives: DefiningObjective[];
}

export interface RcdoActions {
  createRallyCry: (data: { name: string; description?: string }) => Promise<void>;
  updateRallyCry: (id: string, data: { name?: string; description?: string; isActive?: boolean; sortOrder?: number }) => Promise<void>;
  deleteRallyCry: (id: string) => Promise<void>;
  createDefiningObjective: (data: { rallyCryId: string; name: string; description?: string }) => Promise<void>;
  updateDefiningObjective: (id: string, data: { name?: string; description?: string; sortOrder?: number }) => Promise<void>;
  deleteDefiningObjective: (id: string) => Promise<void>;
  createOutcome: (data: { definingObjectiveId: string; name: string; description?: string }) => Promise<void>;
  updateOutcome: (id: string, data: { name?: string; description?: string; sortOrder?: number }) => Promise<void>;
  deleteOutcome: (id: string) => Promise<void>;
  getRallyCryImpact?: (id: string) => Promise<{ commitCount: number }>;
}

interface RcdoManagerProps {
  hierarchy: RallyCry[];
  actions: RcdoActions;
}

type FormMode =
  | { type: "create-rc" }
  | { type: "edit-rc"; rc: RallyCry }
  | { type: "create-do"; rallyCryId: string }
  | { type: "edit-do"; do_: DefiningObjective }
  | { type: "create-outcome"; definingObjectiveId: string }
  | { type: "edit-outcome"; outcome: Outcome }
  | null;

type DeleteMode =
  | { type: "rc"; id: string; name: string }
  | { type: "do"; id: string; name: string }
  | { type: "outcome"; id: string; name: string }
  | null;

export function RcdoManager({ hierarchy, actions }: RcdoManagerProps) {
  const [expandedRCs, setExpandedRCs] = useState<Set<string>>(
    new Set(hierarchy.map((rc) => rc.id))
  );
  const [expandedDOs, setExpandedDOs] = useState<Set<string>>(new Set());
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [deleteMode, setDeleteMode] = useState<DeleteMode>(null);

  function toggleRC(id: string) {
    const next = new Set(expandedRCs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedRCs(next);
  }

  function toggleDO(id: string) {
    const next = new Set(expandedDOs);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setExpandedDOs(next);
  }

  function getFormTitle(): string {
    if (!formMode) return "";
    switch (formMode.type) {
      case "create-rc":
        return "Add Rally Cry";
      case "edit-rc":
        return "Edit Rally Cry";
      case "create-do":
        return "Add Defining Objective";
      case "edit-do":
        return "Edit Defining Objective";
      case "create-outcome":
        return "Add Outcome";
      case "edit-outcome":
        return "Edit Outcome";
    }
  }

  function getInitialName(): string {
    if (!formMode) return "";
    switch (formMode.type) {
      case "edit-rc":
        return formMode.rc.name;
      case "edit-do":
        return formMode.do_.name;
      case "edit-outcome":
        return formMode.outcome.name;
      default:
        return "";
    }
  }

  function getInitialDescription(): string {
    if (!formMode) return "";
    switch (formMode.type) {
      case "edit-rc":
        return formMode.rc.description || "";
      case "edit-do":
        return formMode.do_.description || "";
      case "edit-outcome":
        return formMode.outcome.description || "";
      default:
        return "";
    }
  }

  async function handleFormSubmit(data: {
    name: string;
    description?: string;
  }) {
    if (!formMode) return;
    switch (formMode.type) {
      case "create-rc":
        await actions.createRallyCry(data);
        break;
      case "edit-rc":
        await actions.updateRallyCry(formMode.rc.id, data);
        break;
      case "create-do":
        await actions.createDefiningObjective({
          rallyCryId: formMode.rallyCryId,
          ...data,
        });
        break;
      case "edit-do":
        await actions.updateDefiningObjective(formMode.do_.id, data);
        break;
      case "create-outcome":
        await actions.createOutcome({
          definingObjectiveId: formMode.definingObjectiveId,
          ...data,
        });
        break;
      case "edit-outcome":
        await actions.updateOutcome(formMode.outcome.id, data);
        break;
    }
  }

  async function handleDelete() {
    if (!deleteMode) return;
    switch (deleteMode.type) {
      case "rc":
        await actions.deleteRallyCry(deleteMode.id);
        break;
      case "do":
        await actions.deleteDefiningObjective(deleteMode.id);
        break;
      case "outcome":
        await actions.deleteOutcome(deleteMode.id);
        break;
    }
  }

  async function handleToggleActive(rc: RallyCry) {
    await actions.updateRallyCry(rc.id, { isActive: !rc.isActive });
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button onClick={() => setFormMode({ type: "create-rc" })} size="sm">
          <Plus size={14} />
          Add Rally Cry
        </Button>
      </div>

      <div className="space-y-3">
        {hierarchy.map((rc) => (
          <div
            key={rc.id}
            className="rounded-lg border border-border-default bg-bg-primary"
          >
            {/* Rally Cry header */}
            <div className="flex items-center justify-between px-4 py-3">
              <button
                onClick={() => toggleRC(rc.id)}
                className="flex items-center gap-2 text-left"
              >
                {expandedRCs.has(rc.id) ? (
                  <ChevronDown size={16} className="text-text-muted" />
                ) : (
                  <ChevronRight size={16} className="text-text-muted" />
                )}
                <Flag size={16} className="text-accent-primary" />
                <span className="text-sm font-semibold text-text-primary">
                  {rc.name}
                </span>
                {!rc.isActive && (
                  <Badge variant="carry">Inactive</Badge>
                )}
              </button>
              <div className="flex items-center gap-1">
                <button
                  aria-label={`Toggle active ${rc.name}`}
                  onClick={() => handleToggleActive(rc)}
                  className="rounded p-1 text-text-muted hover:bg-bg-surface hover:text-text-primary transition-colors"
                  title={rc.isActive ? "Deactivate" : "Activate"}
                >
                  {rc.isActive ? (
                    <span className="text-xs font-medium text-status-reconciled">Active</span>
                  ) : (
                    <span className="text-xs font-medium text-text-muted">Activate</span>
                  )}
                </button>
                <button
                  aria-label={`Edit ${rc.name}`}
                  onClick={() => setFormMode({ type: "edit-rc", rc })}
                  className="rounded p-1 text-text-muted hover:bg-bg-surface hover:text-text-primary transition-colors"
                >
                  <Pencil size={14} />
                </button>
                <button
                  aria-label={`Delete ${rc.name}`}
                  onClick={() =>
                    setDeleteMode({ type: "rc", id: rc.id, name: rc.name })
                  }
                  className="rounded p-1 text-text-muted hover:bg-status-carry-bg hover:text-status-carry transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            {/* Defining Objectives */}
            {expandedRCs.has(rc.id) && (
              <div className="border-t border-border-default px-4 pb-3">
                {rc.definingObjectives.map((doItem) => (
                  <div key={doItem.id} className="mt-2">
                    <div className="flex items-center justify-between rounded-md bg-bg-surface px-3 py-2">
                      <button
                        onClick={() => toggleDO(doItem.id)}
                        className="flex items-center gap-2 text-left"
                      >
                        {expandedDOs.has(doItem.id) ? (
                          <ChevronDown size={14} className="text-text-muted" />
                        ) : (
                          <ChevronRight size={14} className="text-text-muted" />
                        )}
                        <Crosshair size={14} className="text-chess-operational" />
                        <span className="text-sm font-medium text-text-primary">
                          {doItem.name}
                        </span>
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          aria-label={`Edit ${doItem.name}`}
                          onClick={() =>
                            setFormMode({ type: "edit-do", do_: doItem })
                          }
                          className="rounded p-1 text-text-muted hover:bg-bg-surface-hover hover:text-text-primary transition-colors"
                        >
                          <Pencil size={12} />
                        </button>
                        <button
                          aria-label={`Delete ${doItem.name}`}
                          onClick={() =>
                            setDeleteMode({
                              type: "do",
                              id: doItem.id,
                              name: doItem.name,
                            })
                          }
                          className="rounded p-1 text-text-muted hover:bg-status-carry-bg hover:text-status-carry transition-colors"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>

                    {/* Outcomes */}
                    {expandedDOs.has(doItem.id) && (
                      <div className="ml-8 mt-1 space-y-1">
                        {doItem.outcomes.map((outcome) => (
                          <div
                            key={outcome.id}
                            className="flex items-center justify-between rounded-md px-3 py-1.5"
                          >
                            <div className="flex items-center gap-2">
                              <CircleDot
                                size={12}
                                className="text-status-reconciled"
                              />
                              <span className="text-sm text-text-secondary">
                                {outcome.name}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                aria-label={`Edit ${outcome.name}`}
                                onClick={() =>
                                  setFormMode({
                                    type: "edit-outcome",
                                    outcome,
                                  })
                                }
                                className="rounded p-1 text-text-muted hover:bg-bg-surface hover:text-text-primary transition-colors"
                              >
                                <Pencil size={12} />
                              </button>
                              <button
                                aria-label={`Delete ${outcome.name}`}
                                onClick={() =>
                                  setDeleteMode({
                                    type: "outcome",
                                    id: outcome.id,
                                    name: outcome.name,
                                  })
                                }
                                className="rounded p-1 text-text-muted hover:bg-status-carry-bg hover:text-status-carry transition-colors"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          onClick={() =>
                            setFormMode({
                              type: "create-outcome",
                              definingObjectiveId: doItem.id,
                            })
                          }
                          className="flex items-center gap-1 px-3 py-1 text-xs text-accent-primary hover:underline"
                        >
                          <Plus size={12} />
                          Add Outcome
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                <button
                  onClick={() =>
                    setFormMode({
                      type: "create-do",
                      rallyCryId: rc.id,
                    })
                  }
                  className="mt-2 flex items-center gap-1 px-3 py-1 text-xs text-accent-primary hover:underline"
                >
                  <Plus size={12} />
                  Add Objective
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Form Modal */}
      <RcdoFormModal
        isOpen={formMode !== null}
        onClose={() => setFormMode(null)}
        onSubmit={handleFormSubmit}
        title={getFormTitle()}
        initialName={getInitialName()}
        initialDescription={getInitialDescription()}
      />

      {/* Delete Dialog */}
      <RcdoDeleteDialog
        isOpen={deleteMode !== null}
        onClose={() => setDeleteMode(null)}
        onConfirm={handleDelete}
        itemName={deleteMode?.name || ""}
        itemType={
          deleteMode?.type === "rc"
            ? "Rally Cry"
            : deleteMode?.type === "do"
            ? "Defining Objective"
            : "Outcome"
        }
        rallyCryId={deleteMode?.type === "rc" ? deleteMode.id : undefined}
        getRallyCryImpact={actions.getRallyCryImpact}
      />
    </div>
  );
}
