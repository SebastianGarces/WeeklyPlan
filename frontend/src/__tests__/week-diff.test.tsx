import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/history",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/actions/plans", () => ({
  fetchDiffAction: vi.fn(),
}));

import { WeekDiffView } from "@/components/history/week-diff-view";
import { HistoryPageClient } from "@/components/history/history-page-client";
import { fetchDiffAction } from "@/actions/plans";
import type { WeekDiff, PlanSummary } from "@/lib/api/types";

const mockDiff: WeekDiff = {
  weekA: { weekStartDate: "2026-03-09", status: "reconciled", commitCount: 4, completionPercentage: 75, alignmentPercentage: 100 },
  weekB: { weekStartDate: "2026-03-16", status: "reconciled", commitCount: 5, completionPercentage: 80, alignmentPercentage: 100 },
  added: [
    { id: "c1", title: "New feature X", chessCategory: "strategic", effortSize: "L", outcomeId: "o1", outcomeName: "Launch SSO" },
  ],
  removed: [
    { id: "c2", title: "Old task Y", chessCategory: "operational", effortSize: "S", outcomeId: "o2", outcomeName: "Reduce Latency" },
  ],
  carriedForward: [
    { id: "c3", title: "Carried task Z", chessCategory: "development", effortSize: "M", outcomeId: "o3", outcomeName: "Onboard Clients" },
  ],
  unchanged: [
    { id: "c4", title: "Stable task W", chessCategory: "operational", effortSize: "M", outcomeId: null, outcomeName: null },
  ],
  metrics: {
    commitCount: { weekA: 4, weekB: 5, delta: 1 },
    completionPercentage: { weekA: 75, weekB: 80, delta: 5 },
    alignmentPercentage: { weekA: 100, weekB: 100, delta: 0 },
  },
};

const mockWeeks: PlanSummary[] = [
  { id: "p1", weekStartDate: "2026-03-16", status: "reconciled", commitCount: 5, completionPercentage: 80, alignmentPercentage: 100, summary: "5 commits" },
  { id: "p2", weekStartDate: "2026-03-09", status: "reconciled", commitCount: 4, completionPercentage: 75, alignmentPercentage: 100, summary: "4 commits" },
  { id: "p3", weekStartDate: "2026-03-02", status: "reconciled", commitCount: 3, completionPercentage: 67, alignmentPercentage: 67, summary: "3 commits" },
];

describe("WeekDiffView", () => {
  it("renders metrics comparison cards", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText(/commits/i)).toBeInTheDocument();
    expect(screen.getByText(/completion/i)).toBeInTheDocument();
    expect(screen.getByText(/alignment/i)).toBeInTheDocument();
  });

  it("renders added commits section with green styling", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText("New feature X")).toBeInTheDocument();
    expect(screen.getByText(/added/i)).toBeInTheDocument();
  });

  it("renders removed commits section", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText("Old task Y")).toBeInTheDocument();
    expect(screen.getByText(/removed/i)).toBeInTheDocument();
  });

  it("renders carried forward commits section", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText("Carried task Z")).toBeInTheDocument();
    expect(screen.getByText(/carried forward/i)).toBeInTheDocument();
  });

  it("renders unchanged commits section", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText("Stable task W")).toBeInTheDocument();
    expect(screen.getByText(/unchanged/i)).toBeInTheDocument();
  });

  it("renders delta indicators for metrics", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText(/\+1/)).toBeInTheDocument();
    expect(screen.getByText(/\+5/)).toBeInTheDocument();
  });

  it("renders close button", () => {
    const onClose = vi.fn();
    render(<WeekDiffView diff={mockDiff} onClose={onClose} />);
    const closeBtn = screen.getByRole("button", { name: /close/i });
    expect(closeBtn).toBeInTheDocument();
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalled();
  });

  it("renders chess category badges", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText(/strategic/i)).toBeInTheDocument();
    expect(screen.getAllByText(/operational/i).length).toBeGreaterThanOrEqual(1);
  });

  it("renders effort badges", () => {
    render(<WeekDiffView diff={mockDiff} onClose={() => {}} />);
    expect(screen.getByText("L")).toBeInTheDocument();
    expect(screen.getByText("S")).toBeInTheDocument();
  });
});

describe("HistoryPageClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders compare mode toggle button", () => {
    render(<HistoryPageClient weeks={mockWeeks} currentWeek="2026-03-23" />);
    expect(screen.getByRole("button", { name: /compare/i })).toBeInTheDocument();
  });

  it("shows checkboxes when compare mode is active", () => {
    render(<HistoryPageClient weeks={mockWeeks} currentWeek="2026-03-23" />);
    fireEvent.click(screen.getByRole("button", { name: /compare/i }));
    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes.length).toBe(mockWeeks.length);
  });

  it("loads diff when two weeks are selected", async () => {
    vi.mocked(fetchDiffAction).mockResolvedValue(mockDiff);
    render(<HistoryPageClient weeks={mockWeeks} currentWeek="2026-03-23" />);

    fireEvent.click(screen.getByRole("button", { name: /compare/i }));
    const checkboxes = screen.getAllByRole("checkbox");
    fireEvent.click(checkboxes[0]);
    fireEvent.click(checkboxes[1]);

    await waitFor(() => {
      expect(fetchDiffAction).toHaveBeenCalledWith("2026-03-09", "2026-03-16");
    });
  });
});
