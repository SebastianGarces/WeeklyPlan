"use client";

import { TeamMemberRow } from "./team-member-row";

interface TeamTableProps {
  members: {
    userId: string;
    name: string;
    role: string;
    status: string;
    commitCount: number;
    alignmentPercentage: number;
    completionPercentage: number;
  }[];
}

export function TeamTable({ members }: TeamTableProps) {
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-border-default bg-bg-surface">
          <th className="py-2 px-4 text-left text-xs font-semibold text-text-secondary">Team Member</th>
          <th className="py-2 px-4 text-left text-xs font-semibold text-text-secondary">Status</th>
          <th className="py-2 px-4 text-left text-xs font-semibold text-text-secondary">Commits</th>
          <th className="py-2 px-4 text-left text-xs font-semibold text-text-secondary">Alignment</th>
          <th className="py-2 px-4 text-left text-xs font-semibold text-text-secondary">Completion</th>
        </tr>
      </thead>
      <tbody>
        {members.map((member) => (
          <TeamMemberRow key={member.userId} member={member} />
        ))}
      </tbody>
    </table>
  );
}
