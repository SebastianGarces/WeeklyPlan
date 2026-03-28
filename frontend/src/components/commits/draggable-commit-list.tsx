"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  DragOverlay,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableCommitCard } from "./sortable-commit-card";
import { CommitCard, type CommitData } from "./commit-card";
import { reorderCommitsAction } from "@/actions/commits";

interface DraggableCommitListProps {
  commits: CommitData[];
  planId: string;
  onEditCommit: (commit: CommitData) => void;
}

export function DraggableCommitList({
  commits: initialCommits,
  planId,
  onEditCommit,
}: DraggableCommitListProps) {
  const [items, setItems] = useState(initialCommits);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);

      if (over && active.id !== over.id) {
        setItems((prev) => {
          const oldIndex = prev.findIndex((c) => c.id === active.id);
          const newIndex = prev.findIndex((c) => c.id === over.id);
          const reordered = arrayMove(prev, oldIndex, newIndex);
          // Fire and forget the server action
          reorderCommitsAction(
            planId,
            reordered.map((c) => c.id)
          );
          return reordered;
        });
      }
    },
    [planId]
  );

  const activeCommit = activeId
    ? items.find((c) => c.id === activeId)
    : null;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-default py-16">
        <p className="text-sm text-text-muted">No commits yet</p>
        <p className="mt-1 text-xs text-text-muted">
          Add your first weekly commit to get started
        </p>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={(event) => setActiveId(String(event.active.id))}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {items.map((commit) => (
            <SortableCommitCard
              key={commit.id}
              commit={commit}
              onEdit={onEditCommit}
            />
          ))}
        </div>
      </SortableContext>
      <DragOverlay>
        {activeCommit ? (
          <div className="opacity-90">
            <CommitCard
              commit={activeCommit}
              isDraft={true}
              onEdit={() => {}}
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
