import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/commits",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/actions/ai", () => ({
  fetchPlanHealthScoreAction: vi.fn(),
}));

import { PlanHealthScore } from "@/components/commits/plan-health-score";
import { fetchPlanHealthScoreAction } from "@/actions/ai";

const mockHealthScore = {
  score: 85,
  grade: "B",
  insights: [
    { category: "alignment", message: "Strong RCDO coverage", impact: "positive" as const },
    { category: "balance", message: "Consider adding strategic commits", impact: "neutral" as const },
    { category: "effort", message: "Too many large items", impact: "negative" as const },
  ],
  summary: "Good plan with room for improvement in strategic balance.",
};

describe("PlanHealthScore", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders check button initially", () => {
    render(<PlanHealthScore planId="plan-1" />);
    expect(screen.getByRole("button", { name: /check plan health/i })).toBeInTheDocument();
  });

  it("fetches score on button click and displays grade", async () => {
    vi.mocked(fetchPlanHealthScoreAction).mockResolvedValue(mockHealthScore);
    render(<PlanHealthScore planId="plan-1" />);

    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    await waitFor(() => {
      expect(screen.getByText("B")).toBeInTheDocument();
    });
    expect(fetchPlanHealthScoreAction).toHaveBeenCalledWith("plan-1");
  });

  it("displays score number", async () => {
    vi.mocked(fetchPlanHealthScoreAction).mockResolvedValue(mockHealthScore);
    render(<PlanHealthScore planId="plan-1" />);

    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    await waitFor(() => {
      expect(screen.getByText("85")).toBeInTheDocument();
    });
  });

  it("displays insights with impact indicators", async () => {
    vi.mocked(fetchPlanHealthScoreAction).mockResolvedValue(mockHealthScore);
    render(<PlanHealthScore planId="plan-1" />);

    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    await waitFor(() => {
      expect(screen.getByText("Strong RCDO coverage")).toBeInTheDocument();
      expect(screen.getByText("Consider adding strategic commits")).toBeInTheDocument();
      expect(screen.getByText("Too many large items")).toBeInTheDocument();
    });
  });

  it("displays summary text", async () => {
    vi.mocked(fetchPlanHealthScoreAction).mockResolvedValue(mockHealthScore);
    render(<PlanHealthScore planId="plan-1" />);

    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    await waitFor(() => {
      expect(screen.getByText(/Good plan with room for improvement/)).toBeInTheDocument();
    });
  });

  it("shows loading state while fetching", async () => {
    let resolve: (v: typeof mockHealthScore) => void;
    vi.mocked(fetchPlanHealthScoreAction).mockImplementation(
      () => new Promise((r) => { resolve = r; })
    );

    render(<PlanHealthScore planId="plan-1" />);
    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    expect(screen.getByText(/analyzing/i)).toBeInTheDocument();

    resolve!(mockHealthScore);
    await waitFor(() => {
      expect(screen.getByText("B")).toBeInTheDocument();
    });
  });

  it("shows refresh button after score is loaded", async () => {
    vi.mocked(fetchPlanHealthScoreAction).mockResolvedValue(mockHealthScore);
    render(<PlanHealthScore planId="plan-1" />);

    fireEvent.click(screen.getByRole("button", { name: /check plan health/i }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /refresh/i })).toBeInTheDocument();
    });
  });
});
