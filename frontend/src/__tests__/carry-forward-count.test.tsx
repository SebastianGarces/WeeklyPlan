import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/commits",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import { CarriedForwardBadge } from "@/components/ui/carried-forward-badge";
import { ChronicCarryForwards } from "@/components/manager/chronic-carry-forwards";

describe("CarriedForwardBadge with count", () => {
  it("renders standard badge when count is not provided", () => {
    render(<CarriedForwardBadge sourceWeekStart="2026-03-09" />);
    expect(screen.getByText(/Carried from/)).toBeInTheDocument();
    expect(screen.queryByText(/\dx/)).not.toBeInTheDocument();
  });

  it("renders standard badge when count is 1", () => {
    render(<CarriedForwardBadge sourceWeekStart="2026-03-09" count={1} />);
    expect(screen.getByText(/Carried from/)).toBeInTheDocument();
    expect(screen.queryByText(/Carried forward/)).not.toBeInTheDocument();
  });

  it("renders warning badge with count when count >= 2", () => {
    render(<CarriedForwardBadge sourceWeekStart="2026-03-09" count={2} />);
    expect(screen.getByText(/Carried forward 2x/)).toBeInTheDocument();
  });

  it("renders warning badge with higher count", () => {
    render(<CarriedForwardBadge sourceWeekStart="2026-03-09" count={5} />);
    expect(screen.getByText(/Carried forward 5x/)).toBeInTheDocument();
  });

  it("applies amber/warning styling when count >= 2", () => {
    const { container } = render(
      <CarriedForwardBadge sourceWeekStart="2026-03-09" count={3} />
    );
    const badge = container.querySelector("span");
    expect(badge?.className).toMatch(/amber/);
  });
});

describe("ChronicCarryForwards", () => {
  it("renders empty state when no chronic carry-forwards", () => {
    render(<ChronicCarryForwards items={[]} />);
    expect(screen.getByText(/No chronic carry-forwards this week/)).toBeInTheDocument();
  });

  it("renders list of chronic carry-forward items", () => {
    const items = [
      { commitTitle: "Fix login bug", memberName: "Alice", carryCount: 3, outcomeId: "o1", outcomeName: "User Auth" },
      { commitTitle: "Update docs", memberName: "Bob", carryCount: 2 },
    ];
    render(<ChronicCarryForwards items={items} />);

    expect(screen.getByText("Fix login bug")).toBeInTheDocument();
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText(/3x/)).toBeInTheDocument();

    expect(screen.getByText("Update docs")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText(/2x/)).toBeInTheDocument();
  });

  it("renders section heading", () => {
    render(<ChronicCarryForwards items={[]} />);
    expect(screen.getByText(/Chronic Carry-Forwards/)).toBeInTheDocument();
  });
});
