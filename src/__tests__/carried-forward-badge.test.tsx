import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({
  usePathname: () => "/commits",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

import { CarriedForwardBadge } from "@/components/ui/carried-forward-badge";

describe("CarriedForwardBadge", () => {
  it("renders badge with formatted source week when sourceWeekStart is provided", () => {
    render(<CarriedForwardBadge sourceWeekStart="2026-03-09" />);
    expect(screen.getByText(/Carried from/)).toBeInTheDocument();
    expect(screen.getByText(/March 9/)).toBeInTheDocument();
  });

  it("returns null when sourceWeekStart is null", () => {
    const { container } = render(<CarriedForwardBadge sourceWeekStart={null} />);
    expect(container.innerHTML).toBe("");
  });
});
