"use client";

import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/avatar";
import { ProgressBar } from "@/components/ui/progress-bar";
import { RcdoDistributionBar } from "./rcdo-distribution-bar";

const RCDO_DOT_COLORS = [
  "bg-rcdo-1",
  "bg-rcdo-2",
  "bg-rcdo-3",
  "bg-rcdo-4",
  "bg-rcdo-5",
];

const RCDO_BAR_COLORS = [
  "bg-rcdo-1",
  "bg-rcdo-2",
  "bg-rcdo-3",
  "bg-rcdo-4",
  "bg-rcdo-5",
];

interface RcdoMember {
  userId: string;
  name: string;
  count: number;
}

interface RallyCryDistribution {
  id: string;
  name: string;
  commitCount: number;
  percentage: number;
  members: RcdoMember[];
}

interface RcdoDistributionData {
  rallyCries: RallyCryDistribution[];
  unalignedCount: number;
}

interface RcdoDistributionProps {
  distribution: RcdoDistributionData;
}

export function RcdoDistribution({ distribution }: RcdoDistributionProps) {
  return (
    <div className="mb-8">
      <h2 className="mb-4 text-base font-semibold text-text-primary">
        RCDO Distribution
      </h2>

      <RcdoDistributionBar
        rallyCries={distribution.rallyCries}
        unalignedCount={distribution.unalignedCount}
        className="mb-4"
      />

      {distribution.unalignedCount > 0 && (
        <p className="mb-4 text-xs text-text-muted">
          {distribution.unalignedCount} unaligned commits
        </p>
      )}

      <div className="space-y-3">
        {distribution.rallyCries.map((rc, index) => (
          <div
            key={rc.id}
            data-testid={`rcdo-card-${rc.id}`}
            className={cn(
              "rounded-lg border border-border-default bg-bg-primary p-4",
              rc.commitCount === 0 && "border-status-carry/30 bg-status-carry-bg/30"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "inline-block h-3 w-3 rounded-full",
                    RCDO_DOT_COLORS[index % RCDO_DOT_COLORS.length]
                  )}
                />
                <span className="text-sm font-medium text-text-primary">
                  {rc.name}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "text-sm font-semibold",
                    rc.commitCount === 0 ? "text-status-carry" : "text-text-primary"
                  )}
                >
                  {rc.commitCount} commits
                </span>
                <span className="text-sm font-medium text-text-secondary">
                  {rc.percentage}%
                </span>
              </div>
            </div>

            {rc.commitCount > 0 && (
              <>
                <div className="mt-2 w-full">
                  <ProgressBar
                    value={rc.percentage}
                    color={RCDO_BAR_COLORS[index % RCDO_BAR_COLORS.length]}
                  />
                </div>

                {rc.members.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {rc.members.map((member) => (
                      <div
                        key={member.userId}
                        className="flex items-center gap-2"
                      >
                        <Avatar name={member.name} size="sm" />
                        <span className="text-xs text-text-secondary">
                          {member.name}
                        </span>
                        <span className="text-xs font-medium text-text-muted">
                          ({member.count})
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {rc.commitCount === 0 && (
              <p className="text-status-carry mt-2 text-xs">
                No commits aligned to this Rally Cry
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
