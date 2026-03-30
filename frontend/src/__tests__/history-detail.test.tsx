import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/history",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import { WeekDetailCard } from "@/components/history/week-detail-card";

const mockCommit = {
  id: "c1",
  title: "Build authentication system",
  description: "Implement login and registration",
  chessCategory: "strategic" as const,
  effortSize: "L" as const,
  priority: 1,
  reconciliationStatus: "done" as const,
  reconciliationNotes: "Completed ahead of schedule",
  carryForward: false,
  carriedForwardFromId: null as string | null,
  outcome: {
    name: "Launch SSO",
    definingObjective: {
      name: "Platform Expansion",
      rallyCry: { name: "Revenue Growth" },
    },
  } as {
    name: string;
    definingObjective: { name: string; rallyCry: { name: string } };
  } | null,
};

describe("WeekDetailCard", () => {
  it("renders commit title", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Build authentication system")).toBeInTheDocument();
  });

  it("renders priority badge", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("P1")).toBeInTheDocument();
  });

  it("renders chess category badge", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Strategic")).toBeInTheDocument();
  });

  it("renders effort badge", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("L")).toBeInTheDocument();
  });

  it("renders RCDO breadcrumb", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Revenue Growth")).toBeInTheDocument();
    expect(screen.getByText("Platform Expansion")).toBeInTheDocument();
    expect(screen.getByText("Launch SSO")).toBeInTheDocument();
  });

  it("renders reconciliation status badge", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Done")).toBeInTheDocument();
  });

  it("renders reconciliation notes", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Completed ahead of schedule")).toBeInTheDocument();
  });

  it("renders description", () => {
    render(<WeekDetailCard commit={mockCommit} />);
    expect(screen.getByText("Implement login and registration")).toBeInTheDocument();
  });
});
