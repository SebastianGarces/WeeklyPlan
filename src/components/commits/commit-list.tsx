"use client";

import { CommitCard, type CommitData } from "./commit-card";

interface CommitListProps {
  commits: CommitData[];
  isDraft: boolean;
  onEditCommit: (commit: CommitData) => void;
}

export function CommitList({ commits, isDraft, onEditCommit }: CommitListProps) {
  if (commits.length === 0) {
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
    <div className="space-y-3">
      {commits.map((commit) => (
        <CommitCard
          key={commit.id}
          commit={commit}
          isDraft={isDraft}
          onEdit={onEditCommit}
        />
      ))}
    </div>
  );
}
