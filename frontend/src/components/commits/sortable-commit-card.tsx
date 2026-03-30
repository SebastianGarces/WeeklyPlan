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
    <div ref={setNodeRef} style={style} className="relative group">
      <button
        type="button"
        className="absolute left-0.5 top-1/2 -translate-y-1/2 z-10 flex cursor-grab items-center rounded p-1 text-text-muted/0 transition-all group-hover:text-text-muted hover:!text-text-secondary active:cursor-grabbing"
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={14} />
      </button>
      <CommitCard commit={commit} isDraft={true} onEdit={onEdit} />
    </div>
  );
}
