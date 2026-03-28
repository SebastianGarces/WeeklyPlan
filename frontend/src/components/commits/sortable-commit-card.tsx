"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { CommitCard, type CommitData } from "./commit-card";

interface SortableCommitCardProps {
  commit: CommitData;
  onEdit: (commit: CommitData) => void;
}

export function SortableCommitCard({ commit, onEdit }: SortableCommitCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: commit.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="flex items-stretch gap-0">
      <button
        type="button"
        className="flex shrink-0 cursor-grab items-center rounded-l-lg border border-r-0 border-border-default bg-bg-secondary px-2 text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-secondary active:cursor-grabbing"
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={16} />
      </button>
      <div className="min-w-0 flex-1">
        <CommitCard commit={commit} isDraft={true} onEdit={onEdit} />
      </div>
    </div>
  );
}
