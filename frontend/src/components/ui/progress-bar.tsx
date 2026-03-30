import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number;
  className?: string;
  color?: string;
}

export function ProgressBar({ value, className, color }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      className={cn("h-2 w-full rounded-full bg-border-default", className)}
    >
      <div
        data-testid="progress-fill"
        className={cn(
          "h-full rounded-full transition-all",
          color || "bg-accent-primary"
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
