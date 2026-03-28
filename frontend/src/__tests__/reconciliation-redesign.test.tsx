import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";

// Mock modules before imports
vi.mock("next/navigation", () => ({
  usePathname: () => "/reconciliation",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/actions/commits", () => ({
  reconcileCommitAction: vi.fn(),
}));

vi.mock("@/actions/plans", () => ({
  finalizeReconciliationAction: vi.fn(),
  updateReflectionAction: vi.fn(),
}));

// Minimal motion mock -- render children as-is
vi.mock("motion/react", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target: object, prop: string) => {
        // Return a component that renders the HTML element with all standard props
        const MotionComponent = ({
          children,
          initial: _initial,
          animate: _animate,
          exit: _exit,
          transition: _transition,
          layout: _layout,
          layoutId: _layoutId,
          whileHover: _whileHover,
          whileTap: _whileTap,
          ...rest
        }: Record<string, unknown>) => {
          const Element = prop as unknown as React.ElementType;
          return <Element {...rest}>{children as React.ReactNode}</Element>;
        };
        MotionComponent.displayName = `motion.${prop}`;
        return MotionComponent;
      },
    }
  ),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => (
    <>{children}</>
  ),
}));

import { ReconciliationCard } from "@/components/reconciliation/reconciliation-card";
import { ReconciliationProgress } from "@/components/reconciliation/reconciliation-progress";
import { ReconciliationSummaryMetrics } from "@/components/reconciliation/reconciliation-summary-metrics";
import { ReconciliationPageClient } from "@/components/reconciliation/reconciliation-page-client";
import { ToastProvider } from "@/components/ui/toast";

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

const mockCommit = {
  id: "c1",
  title: "Implement authentication flow",
  description: "Add login and registration pages" as string | null,
  chessCategory: "strategic" as string,
  effortSize: "M" as string,
  priority: 1,
  reconciliationStatus: null as string | null,
  reconciliationNotes: null as string | null,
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

// ── ReconciliationCard (split planned-vs-actual layout) ──

describe("ReconciliationCard — split layout", () => {
  const onStatusChange = vi.fn();

  beforeEach(() => {
    onStatusChange.mockClear();
  });

  it("renders a two-column layout with Planned and Actual sections", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("Planned")).toBeInTheDocument();
    expect(screen.getByText("Actual")).toBeInTheDocument();
  });

  it("renders commit title in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(
      screen.getByText("Implement authentication flow")
    ).toBeInTheDocument();
  });

  it("renders priority badge in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("P1")).toBeInTheDocument();
  });

  it("renders chess category badge in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("Strategic")).toBeInTheDocument();
  });

  it("renders effort badge in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("M")).toBeInTheDocument();
  });

  it("renders RCDO breadcrumb in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("Revenue Growth")).toBeInTheDocument();
    expect(screen.getByText("Platform Expansion")).toBeInTheDocument();
    expect(screen.getByText("Launch SSO")).toBeInTheDocument();
  });

  it("renders description in the Planned column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(
      screen.getByText("Add login and registration pages")
    ).toBeInTheDocument();
  });

  it("renders status toggle buttons in the Actual column", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Partial" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Not Done" })
    ).toBeInTheDocument();
  });

  it("calls onStatusChange callback when status is toggled", () => {
    render(
      <ReconciliationCard commit={mockCommit} onStatusChange={onStatusChange} />,
      { wrapper: Wrapper }
    );
    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onStatusChange).toHaveBeenCalledWith("c1", "done");
  });

  it("shows notes textarea when a status is selected", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "done" };
    render(
      <ReconciliationCard
        commit={withStatus}
        onStatusChange={onStatusChange}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.getByPlaceholderText(/notes/i)).toBeInTheDocument();
  });

  it("shows carry forward checkbox for not_done status", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "not_done" };
    render(
      <ReconciliationCard
        commit={withStatus}
        onStatusChange={onStatusChange}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.getByLabelText(/carry forward/i)).toBeInTheDocument();
  });

  it("shows carry forward checkbox for partial status", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "partial" };
    render(
      <ReconciliationCard
        commit={withStatus}
        onStatusChange={onStatusChange}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.getByLabelText(/carry forward/i)).toBeInTheDocument();
  });

  it("does not show carry forward checkbox for done status", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "done" };
    render(
      <ReconciliationCard
        commit={withStatus}
        onStatusChange={onStatusChange}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.queryByLabelText(/carry forward/i)).not.toBeInTheDocument();
  });
});

// ── ReconciliationSummaryMetrics ──

describe("ReconciliationSummaryMetrics", () => {
  const defaultMetrics = {
    effortCounts: { S: 2, M: 3, L: 1 },
    reviewedCount: 4,
    totalCount: 6,
    completionRate: 67,
    categorySplit: { strategic: 2, operational: 3, development: 1 },
  };

  it("renders planned effort counts", () => {
    render(<ReconciliationSummaryMetrics {...defaultMetrics} />);
    // Should display effort breakdown
    expect(screen.getByText("Planned Effort")).toBeInTheDocument();
    expect(screen.getByText(/2S/)).toBeInTheDocument();
    expect(screen.getByText(/3M/)).toBeInTheDocument();
    expect(screen.getByText(/1L/)).toBeInTheDocument();
  });

  it("renders reviewed count", () => {
    render(<ReconciliationSummaryMetrics {...defaultMetrics} />);
    expect(screen.getByText("Reviewed")).toBeInTheDocument();
    expect(screen.getByText("4 / 6")).toBeInTheDocument();
  });

  it("renders completion rate", () => {
    render(<ReconciliationSummaryMetrics {...defaultMetrics} />);
    expect(screen.getByText("Completion")).toBeInTheDocument();
    expect(screen.getByText("67%")).toBeInTheDocument();
  });

  it("renders category split", () => {
    render(<ReconciliationSummaryMetrics {...defaultMetrics} />);
    expect(screen.getByText("Category Split")).toBeInTheDocument();
  });
});

// ── ReconciliationProgress (enhanced with status breakdown) ──

describe("ReconciliationProgress — enhanced", () => {
  it("renders correct fraction text", () => {
    render(
      <ReconciliationProgress
        reviewed={2}
        total={5}
        statusBreakdown={{ done: 1, partial: 1, not_done: 0 }}
      />
    );
    expect(screen.getByText(/2 of 5 reviewed/)).toBeInTheDocument();
  });

  it("renders status breakdown segments", () => {
    const { container } = render(
      <ReconciliationProgress
        reviewed={3}
        total={5}
        statusBreakdown={{ done: 2, partial: 1, not_done: 0 }}
      />
    );
    // Should have colored segments for status breakdown
    const segments = container.querySelectorAll(
      "[data-testid='status-segment']"
    );
    expect(segments.length).toBeGreaterThanOrEqual(1);
  });

  it("shows done/partial/not_done labels", () => {
    render(
      <ReconciliationProgress
        reviewed={3}
        total={5}
        statusBreakdown={{ done: 2, partial: 1, not_done: 0 }}
      />
    );
    expect(screen.getByText(/2 done/i)).toBeInTheDocument();
    expect(screen.getByText(/1 partial/i)).toBeInTheDocument();
  });
});

// ── ReconciliationPageClient (expanded with aggregate state) ──

describe("ReconciliationPageClient — aggregate state", () => {
  const mockCommits = [
    { ...mockCommit, id: "c1", effortSize: "S", chessCategory: "strategic" },
    {
      ...mockCommit,
      id: "c2",
      title: "Task 2",
      effortSize: "M",
      chessCategory: "operational",
      reconciliationStatus: "done",
    },
    {
      ...mockCommit,
      id: "c3",
      title: "Task 3",
      effortSize: "L",
      chessCategory: "development",
      reconciliationStatus: "partial",
    },
  ];

  it("renders summary metrics component", () => {
    render(
      <ReconciliationPageClient
        planId="p1"
        status="reconciling"
        commits={mockCommits}
        isReconciling={true}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.getByText("Planned Effort")).toBeInTheDocument();
    expect(screen.getByText("Reviewed")).toBeInTheDocument();
  });

  it("renders finalize button", () => {
    render(
      <ReconciliationPageClient
        planId="p1"
        status="reconciling"
        commits={mockCommits}
        isReconciling={true}
      />,
      { wrapper: Wrapper }
    );
    expect(
      screen.getByRole("button", { name: /finalize/i })
    ).toBeInTheDocument();
  });

  it("disables finalize button when not all commits are reconciled", () => {
    render(
      <ReconciliationPageClient
        planId="p1"
        status="reconciling"
        commits={mockCommits}
        isReconciling={true}
      />,
      { wrapper: Wrapper }
    );
    expect(screen.getByRole("button", { name: /finalize/i })).toBeDisabled();
  });
});
