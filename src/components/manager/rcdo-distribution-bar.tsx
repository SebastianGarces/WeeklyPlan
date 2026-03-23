"use client";

import { cn } from "@/lib/utils";

const RCDO_COLORS = [
  "bg-rcdo-1",
  "bg-rcdo-2",
  "bg-rcdo-3",
  "bg-rcdo-4",
  "bg-rcdo-5",
];

interface RallyCryData {
  id: string;
  name: string;
  commitCount: number;
  percentage: number;
}

interface RcdoDistributionBarProps {
  rallyCries: RallyCryData[];
  unalignedCount: number;
  className?: string;
}

export function RcdoDistributionBar({
  rallyCries,
  unalignedCount,
  className,
}: RcdoDistributionBarProps) {
  const total = rallyCries.reduce((sum, rc) => sum + rc.commitCount, 0) + unalignedCount;

  if (total === 0) {
    return (
      <div
        data-testid="rcdo-distribution-bar"
        className={cn("flex h-3 w-full overflow-hidden rounded-full bg-border-default", className)}
      />
    );
  }

  return (
    <div
      data-testid="rcdo-distribution-bar"
      className={cn("flex h-3 w-full overflow-hidden rounded-full bg-border-default", className)}
    >
      {rallyCries.map((rc, index) => {
        if (rc.commitCount === 0) return null;
        const widthPercent = (rc.commitCount / total) * 100;
        return (
          <div
            key={rc.id}
            data-testid={`rcdo-bar-segment-${rc.id}`}
            title={`${rc.name}: ${rc.commitCount} commits`}
            className={cn(
              "h-full transition-all",
              RCDO_COLORS[index % RCDO_COLORS.length]
            )}
            style={{ width: `${widthPercent}%` }}
          />
        );
      })}
      {unalignedCount > 0 && (
        <div
          data-testid="rcdo-bar-unaligned"
          title={`Unaligned: ${unalignedCount} commits`}
          className="h-full bg-rcdo-unaligned transition-all"
          style={{ width: `${(unalignedCount / total) * 100}%` }}
        />
      )}
    </div>
  );
}
