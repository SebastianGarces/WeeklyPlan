"use client";

import { useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress-bar";

interface TeamMemberRowProps {
  member: {
    userId: string;
    name: string;
    role: string;
    status: string;
    commitCount: number;
    alignmentPercentage: number;
    completionPercentage: number;
  };
}

export function TeamMemberRow({ member }: TeamMemberRowProps) {
  const router = useRouter();

  type StatusVariant = "draft" | "locked" | "reconciling" | "reconciled";
  const statusMap: Record<string, StatusVariant> = {
    draft: "draft",
    locked: "locked",
    reconciling: "reconciling",
    reconciled: "reconciled",
  };
  const statusVariant: StatusVariant = statusMap[member.status] || "draft";

  return (
    <tr
      onClick={() => router.push(`/manager/team/${member.userId}`)}
      className="cursor-pointer border-b border-border-default hover:bg-bg-surface transition-colors"
    >
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <Avatar name={member.name} size="md" />
          <span className="text-sm font-medium text-text-primary">{member.name}</span>
        </div>
      </td>
      <td className="py-3 px-4">
        <Badge variant={statusVariant}>{member.status.toUpperCase()}</Badge>
      </td>
      <td className="py-3 px-4 text-sm text-text-primary">{member.commitCount}</td>
      <td className="py-3 px-4 text-sm text-text-primary">{member.alignmentPercentage}%</td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <div className="w-24">
            <ProgressBar value={member.completionPercentage} />
          </div>
          <span className="text-sm text-text-primary">{member.completionPercentage}%</span>
        </div>
      </td>
    </tr>
  );
}
