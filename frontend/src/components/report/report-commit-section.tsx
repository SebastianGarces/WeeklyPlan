"use client";

import { useState } from "react";
import { Users, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { ReportCommitsByMember } from "./report-commits-by-member";
import { ReportCommitsByRcdo } from "./report-commits-by-rcdo";
import type { ReportMember } from "@/lib/api/types";

interface ReportCommitSectionProps {
  members: ReportMember[];
}

type ViewMode = "member" | "rcdo";

export function ReportCommitSection({ members }: ReportCommitSectionProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("member");

  return (
    <div className="report-section mb-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-semibold text-text-primary">
          Commits
        </h2>

        <div data-print-hide className="flex items-center gap-1 rounded-lg border border-border-default bg-bg-primary p-1">
          <button
            onClick={() => setViewMode("member")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              viewMode === "member"
                ? "bg-bg-surface text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Users size={14} />
            By Member
          </button>
          <button
            onClick={() => setViewMode("rcdo")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
              viewMode === "rcdo"
                ? "bg-bg-surface text-text-primary"
                : "text-text-secondary hover:text-text-primary"
            )}
          >
            <Target size={14} />
            By Rally Cry
          </button>
        </div>
      </div>

      {viewMode === "member" ? (
        <ReportCommitsByMember members={members} />
      ) : (
        <ReportCommitsByRcdo members={members} />
      )}
    </div>
  );
}
