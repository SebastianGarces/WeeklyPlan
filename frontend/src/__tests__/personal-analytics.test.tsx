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
  { weekStartDate: "2026-03-23", commitCount: 5, completionPct: 80, alignmentPct: 100, carryForwardCount: 0, focusDistribution: { strategic: 2, operational: 2, development: 1 } },
  { weekStartDate: "2026-03-16", commitCount: 4, completionPct: 75, alignmentPct: 100, carryForwardCount: 1, focusDistribution: { strategic: 1, operational: 2, development: 1 } },
  { weekStartDate: "2026-03-09", commitCount: 3, completionPct: 67, alignmentPct: 67, carryForwardCount: 0, focusDistribution: { strategic: 0, operational: 2, development: 1 } },
];

const mockTopOutcomes: TopOutcome[] = [
  { outcomeId: "o1", outcomeName: "Launch SSO", count: 8 },
  { outcomeId: "o2", outcomeName: "Onboard Clients", count: 5 },
  { outcomeId: "o3", outcomeName: "Reduce Latency", count: 3 },
];

const mockFocusTrend: FocusTrendEntry[] = [
  { weekStartDate: "2026-03-23", strategicPct: 40, operationalPct: 40, developmentPct: 20 },
  { weekStartDate: "2026-03-16", strategicPct: 25, operationalPct: 50, developmentPct: 25 },
  { weekStartDate: "2026-03-09", strategicPct: 0, operationalPct: 67, developmentPct: 33 },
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

  it("renders numbered list", () => {
    render(<TopOutcomes outcomes={mockTopOutcomes} />);
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    // "3" appears both as rank and count badge, so just check it exists
    expect(screen.getAllByText("3").length).toBeGreaterThanOrEqual(1);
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
