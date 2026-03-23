import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/commits",
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

// Mock next/link
vi.mock("next/link", () => ({
  default: ({
    children,
    href,
    ...props
  }: {
    children: React.ReactNode;
    href: string;
    [key: string]: unknown;
  }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

import { ToastProvider, useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { WeekNavigator } from "@/components/ui/week-navigator";
import { Button } from "@/components/ui/button";

// Test helper to trigger toast
function ToastTrigger({ type }: { type: "success" | "error" | "info" }) {
  const { toast } = useToast();
  return (
    <button onClick={() => toast(`Test ${type} message`, type)}>
      Trigger {type}
    </button>
  );
}

describe("Toast", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders a toast message when triggered", () => {
    render(
      <ToastProvider>
        <ToastTrigger type="success" />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText("Trigger success"));
    expect(screen.getByText("Test success message")).toBeInTheDocument();
  });

  it("renders error toast with correct styling", () => {
    render(
      <ToastProvider>
        <ToastTrigger type="error" />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText("Trigger error"));
    expect(screen.getByText("Test error message")).toBeInTheDocument();
  });

  it("auto-dismisses after 4 seconds", () => {
    render(
      <ToastProvider>
        <ToastTrigger type="info" />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText("Trigger info"));
    expect(screen.getByText("Test info message")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(4100);
    });

    expect(screen.queryByText("Test info message")).not.toBeInTheDocument();
  });

  it("dismisses toast on close button click", () => {
    render(
      <ToastProvider>
        <ToastTrigger type="success" />
      </ToastProvider>
    );

    fireEvent.click(screen.getByText("Trigger success"));
    expect(screen.getByText("Test success message")).toBeInTheDocument();

    const closeButton = screen.getByLabelText("Dismiss toast");
    fireEvent.click(closeButton);
    expect(screen.queryByText("Test success message")).not.toBeInTheDocument();
  });
});

describe("ConfirmDialog", () => {
  it("renders title and description when open", () => {
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete Item?"
        description="This action cannot be undone."
      />
    );

    expect(screen.getByText("Delete Item?")).toBeInTheDocument();
    expect(
      screen.getByText("This action cannot be undone.")
    ).toBeInTheDocument();
  });

  it("calls onConfirm when confirm button is clicked", () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={onConfirm}
        title="Confirm?"
        description="Are you sure?"
      />
    );

    fireEvent.click(screen.getByText("Confirm"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button is clicked", () => {
    const onClose = vi.fn();
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={onClose}
        onConfirm={vi.fn()}
        title="Confirm?"
        description="Are you sure?"
      />
    );

    fireEvent.click(screen.getByText("Cancel"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders custom confirm label", () => {
    render(
      <ConfirmDialog
        isOpen={true}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Delete?"
        description="Sure?"
        confirmLabel="Delete Forever"
      />
    );

    expect(screen.getByText("Delete Forever")).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(
      <ConfirmDialog
        isOpen={false}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
        title="Hidden"
        description="Should not appear"
      />
    );

    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
  });
});

describe("WeekNavigator", () => {
  it("renders the formatted week range", () => {
    render(
      <WeekNavigator
        weekStart="2026-03-16"
        currentWeekStart="2026-03-16"
        basePath="/commits"
      />
    );

    expect(screen.getByText("March 16 – 20, 2026")).toBeInTheDocument();
  });

  it("shows Current Week badge when viewing current week", () => {
    render(
      <WeekNavigator
        weekStart="2026-03-16"
        currentWeekStart="2026-03-16"
        basePath="/commits"
      />
    );

    expect(screen.getByText("Current Week")).toBeInTheDocument();
  });

  it("does not show Current Week badge for other weeks", () => {
    render(
      <WeekNavigator
        weekStart="2026-03-09"
        currentWeekStart="2026-03-16"
        basePath="/commits"
      />
    );

    expect(screen.queryByText("Current Week")).not.toBeInTheDocument();
  });

  it("renders previous week link with correct href", () => {
    render(
      <WeekNavigator
        weekStart="2026-03-16"
        currentWeekStart="2026-03-16"
        basePath="/commits"
      />
    );

    const prevLink = screen.getByLabelText("Previous week");
    expect(prevLink).toHaveAttribute("href", "/commits?week=2026-03-09");
  });

  it("renders next week link with correct href", () => {
    render(
      <WeekNavigator
        weekStart="2026-03-16"
        currentWeekStart="2026-03-16"
        basePath="/commits"
      />
    );

    const nextLink = screen.getByLabelText("Next week");
    expect(nextLink).toHaveAttribute("href", "/commits?week=2026-03-23");
  });
});

describe("Button loading state", () => {
  it("shows spinner when loading is true", () => {
    render(<Button loading={true}>Save</Button>);

    expect(screen.getByTestId("button-spinner")).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("disables button when loading is true", () => {
    render(<Button loading={true}>Save</Button>);

    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("does not show spinner when loading is false", () => {
    render(<Button loading={false}>Save</Button>);

    expect(screen.queryByTestId("button-spinner")).not.toBeInTheDocument();
  });

  it("does not show spinner when loading is undefined", () => {
    render(<Button>Save</Button>);

    expect(screen.queryByTestId("button-spinner")).not.toBeInTheDocument();
  });
});
