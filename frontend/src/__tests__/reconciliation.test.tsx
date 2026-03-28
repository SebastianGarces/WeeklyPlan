import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/reconciliation",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/actions/commits", () => ({
  reconcileCommitAction: vi.fn(),
}));

// Minimal motion mock
vi.mock("motion/react", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target: object, prop: string) => {
        const MotionComponent = ({
          children,
          initial: _i,
          animate: _a,
          exit: _e,
          transition: _t,
          layout: _l,
          layoutId: _li,
          whileHover: _wh,
          whileTap: _wt,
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
import { ToastProvider } from "@/components/ui/toast";

function Wrapper({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}

const mockCommit = {
  id: "c1",
  title: "Implement authentication flow",
  description: "Add login and registration pages" as string | null,
  chessCategory: "strategic" as const,
  effortSize: "M" as const,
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

describe("ReconciliationCard", () => {
  it("renders status toggle buttons when no status is set", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Partial" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Not Done" })
    ).toBeInTheDocument();
  });

  it("always shows status buttons even when a status is already selected", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "done" };
    render(<ReconciliationCard commit={withStatus} />, { wrapper: Wrapper });
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Partial" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Not Done" })
    ).toBeInTheDocument();
  });

  it("renders commit title", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(
      screen.getByText("Implement authentication flow")
    ).toBeInTheDocument();
  });

  it("renders priority badge", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(screen.getByText("P1")).toBeInTheDocument();
  });

  it("renders chess category badge", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(screen.getByText("Strategic")).toBeInTheDocument();
  });

  it("renders effort badge", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(screen.getByText("M")).toBeInTheDocument();
  });

  it("renders RCDO breadcrumb when outcome exists", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(screen.getByText("Revenue Growth")).toBeInTheDocument();
    expect(screen.getByText("Platform Expansion")).toBeInTheDocument();
    expect(screen.getByText("Launch SSO")).toBeInTheDocument();
  });

  it("renders description when present", () => {
    render(<ReconciliationCard commit={mockCommit} />, { wrapper: Wrapper });
    expect(
      screen.getByText("Add login and registration pages")
    ).toBeInTheDocument();
  });

  it("shows notes field when status is selected", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "done" };
    render(<ReconciliationCard commit={withStatus} />, { wrapper: Wrapper });
    expect(screen.getByPlaceholderText(/notes/i)).toBeInTheDocument();
  });

  it("shows carry forward checkbox for not_done", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "not_done" };
    render(<ReconciliationCard commit={withStatus} />, { wrapper: Wrapper });
    expect(screen.getByLabelText(/carry forward/i)).toBeInTheDocument();
  });

  it("shows carry forward checkbox for partial", () => {
    const withStatus = { ...mockCommit, reconciliationStatus: "partial" };
    render(<ReconciliationCard commit={withStatus} />, { wrapper: Wrapper });
    expect(screen.getByLabelText(/carry forward/i)).toBeInTheDocument();
  });
});

describe("ReconciliationProgress", () => {
  it("renders correct fraction", () => {
    render(<ReconciliationProgress reviewed={1} total={3} />);
    expect(screen.getByText(/1 of 3 reviewed/)).toBeInTheDocument();
  });

  it("renders progress bar", () => {
    const { container } = render(
      <ReconciliationProgress reviewed={2} total={4} />
    );
    const fill = container.querySelector('[data-testid="progress-fill"]');
    expect(fill).toHaveStyle({ width: "50%" });
  });
});
