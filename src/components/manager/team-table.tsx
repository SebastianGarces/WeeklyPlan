"use client";

import { useState, useMemo } from "react";
import { TeamMemberRow } from "./team-member-row";
import { Button } from "@/components/ui/button";
import { ChevronUp, ChevronDown } from "lucide-react";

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

type SortColumn = "name" | "status" | "commitCount" | "alignmentPercentage" | "completionPercentage";
type SortDirection = "asc" | "desc";

const PAGE_SIZE = 10;

export function TeamTable({ members }: TeamTableProps) {
  const [sortColumn, setSortColumn] = useState<SortColumn>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentPage, setCurrentPage] = useState(0);

  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
    setCurrentPage(0);
  };

  const sortedMembers = useMemo(() => {
    return [...members].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      const cmp = typeof aVal === "string" ? aVal.localeCompare(bVal as string) : (aVal as number) - (bVal as number);
      return sortDirection === "asc" ? cmp : -cmp;
    });
  }, [members, sortColumn, sortDirection]);

  const paginatedMembers = sortedMembers.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(sortedMembers.length / PAGE_SIZE));

  const SortIcon = ({ column }: { column: SortColumn }) => {
    if (sortColumn !== column) return null;
    return sortDirection === "asc" ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div>
      <table className="w-full">
        <thead>
          <tr className="border-b border-border-default bg-bg-surface">
            <th
              className="cursor-pointer py-2 px-4 text-left text-xs font-semibold text-text-secondary"
              onClick={() => handleSort("name")}
            >
              <span className="inline-flex items-center gap-1">Team Member <SortIcon column="name" /></span>
            </th>
            <th
              className="cursor-pointer py-2 px-4 text-left text-xs font-semibold text-text-secondary"
              onClick={() => handleSort("status")}
            >
              <span className="inline-flex items-center gap-1">Status <SortIcon column="status" /></span>
            </th>
            <th
              className="cursor-pointer py-2 px-4 text-left text-xs font-semibold text-text-secondary"
              onClick={() => handleSort("commitCount")}
            >
              <span className="inline-flex items-center gap-1">Commits <SortIcon column="commitCount" /></span>
            </th>
            <th
              className="cursor-pointer py-2 px-4 text-left text-xs font-semibold text-text-secondary"
              onClick={() => handleSort("alignmentPercentage")}
            >
              <span className="inline-flex items-center gap-1">Alignment <SortIcon column="alignmentPercentage" /></span>
            </th>
            <th
              className="cursor-pointer py-2 px-4 text-left text-xs font-semibold text-text-secondary"
              onClick={() => handleSort("completionPercentage")}
            >
              <span className="inline-flex items-center gap-1">Completion <SortIcon column="completionPercentage" /></span>
            </th>
          </tr>
        </thead>
        <tbody>
          {paginatedMembers.map((member) => (
            <TeamMemberRow key={member.userId} member={member} />
          ))}
        </tbody>
      </table>
      {members.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between px-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => p - 1)}
            disabled={currentPage === 0}
          >
            Previous
          </Button>
          <span className="text-sm text-text-secondary">
            Page {currentPage + 1} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => p + 1)}
            disabled={(currentPage + 1) * PAGE_SIZE >= sortedMembers.length}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
