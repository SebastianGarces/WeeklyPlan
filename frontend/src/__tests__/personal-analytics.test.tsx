import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/analytics",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import { PersonalStatsBar } from "@/components/analytics/personal-stats-bar";
import { CompletionTrend } from "@/components/analytics/completion-trend";
import { FocusEvolution } from "@/components/analytics/focus-evolution";
import { TopOutcomes } from "@/components/analytics/top-outcomes";
import { WeeklyTrendGrid } from "@/components/analytics/weekly-trend-grid";
import type { WeeklyHistoryEntry, TopOutcome, FocusTrendEntry } from "@/lib/api/types";

const mockHistory: WeeklyHistoryEntry[] = [
  { weekStartDate: "2026-03-23", commitCount: 5, completionPercentage: 80, alignmentPercentage: 100, status: "reconciled" },
  { weekStartDate: "2026-03-16", commitCount: 4, completionPercentage: 75, alignmentPercentage: 100, status: "reconciled" },
  { weekStartDate: "2026-03-09", commitCount: 3, completionPercentage: 67, alignmentPercentage: 67, status: "reconciled" },
];

const mockTopOutcomes: TopOutcome[] = [
  { outcomeId: "o1", outcomeName: "Launch SSO", definingObjectiveName: "Platform Expansion", rallyCryName: "Revenue Growth", count: 8 },
  { outcomeId: "o2", outcomeName: "Onboard Clients", definingObjectiveName: "New Market", rallyCryName: "Revenue Growth", count: 5 },
  { outcomeId: "o3", outcomeName: "Reduce Latency", definingObjectiveName: "Performance", rallyCryName: "Operational Excellence", count: 3 },
];

const mockFocusTrend: FocusTrendEntry[] = [
  { weekStartDate: "2026-03-23", strategic: 2, operational: 2, development: 1 },
  { weekStartDate: "2026-03-16", strategic: 1, operational: 2, development: 1 },
  { weekStartDate: "2026-03-09", strategic: 0, operational: 2, development: 1 },
];

describe("PersonalStatsBar", () => {
  it("renders all four stat cards", () => {
    render(
      <PersonalStatsBar
        avgCompletion={74}
        avgAlignment={89}
        totalCommits={42}
        streakCount={3}
      />
    );
    expect(screen.getByText("74%")).toBeInTheDocument();
    expect(screen.getByText("89%")).toBeInTheDocument();
    expect(screen.getByText("42")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("renders stat labels", () => {
    render(
      <PersonalStatsBar
        avgCompletion={74}
        avgAlignment={89}
        totalCommits={42}
        streakCount={3}
      />
    );
    expect(screen.getByText(/avg completion/i)).toBeInTheDocument();
    expect(screen.getByText(/avg alignment/i)).toBeInTheDocument();
    expect(screen.getByText(/total commits/i)).toBeInTheDocument();
    expect(screen.getByText(/streak/i)).toBeInTheDocument();
  });
});

describe("CompletionTrend", () => {
  it("renders SVG sparkline", () => {
    const { container } = render(<CompletionTrend history={mockHistory} />);
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("renders section title", () => {
    render(<CompletionTrend history={mockHistory} />);
    expect(screen.getByText(/completion trend/i)).toBeInTheDocument();
  });
});

describe("FocusEvolution", () => {
  it("renders section title", () => {
    render(<FocusEvolution trend={mockFocusTrend} />);
    expect(screen.getByText(/focus evolution/i)).toBeInTheDocument();
  });

  it("renders category legend items", () => {
    render(<FocusEvolution trend={mockFocusTrend} />);
    expect(screen.getByText(/strategic/i)).toBeInTheDocument();
    expect(screen.getByText(/operational/i)).toBeInTheDocument();
    expect(screen.getByText(/development/i)).toBeInTheDocument();
  });
});

describe("TopOutcomes", () => {
  it("renders top outcomes list", () => {
    render(<TopOutcomes outcomes={mockTopOutcomes} />);
    expect(screen.getByText("Launch SSO")).toBeInTheDocument();
    expect(screen.getByText("Onboard Clients")).toBeInTheDocument();
    expect(screen.getByText("Reduce Latency")).toBeInTheDocument();
  });

  it("renders breadcrumb paths", () => {
    render(<TopOutcomes outcomes={mockTopOutcomes} />);
    // Breadcrumb format: "Rally Cry > Defining Objective"
    expect(screen.getAllByText(/Revenue Growth/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/Operational Excellence/)).toBeInTheDocument();
  });

  it("renders count badges", () => {
    render(<TopOutcomes outcomes={mockTopOutcomes} />);
    expect(screen.getByText("8")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("renders section title", () => {
    render(<TopOutcomes outcomes={mockTopOutcomes} />);
    expect(screen.getByText(/top outcomes/i)).toBeInTheDocument();
  });
});

describe("WeeklyTrendGrid", () => {
  it("renders week cards", () => {
    render(<WeeklyTrendGrid history={mockHistory} />);
    expect(screen.getByText(/Mar 23/)).toBeInTheDocument();
    expect(screen.getByText(/Mar 16/)).toBeInTheDocument();
  });

  it("renders completion percentages", () => {
    render(<WeeklyTrendGrid history={mockHistory} />);
    expect(screen.getByText("80%")).toBeInTheDocument();
    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getAllByText("67%").length).toBeGreaterThanOrEqual(1);
  });

  it("renders commit counts", () => {
    render(<WeeklyTrendGrid history={mockHistory} />);
    expect(screen.getByText(/5 commits/)).toBeInTheDocument();
    expect(screen.getByText(/4 commits/)).toBeInTheDocument();
  });

  it("renders section title", () => {
    render(<WeeklyTrendGrid history={mockHistory} />);
    expect(screen.getByText(/weekly overview/i)).toBeInTheDocument();
  });
});
