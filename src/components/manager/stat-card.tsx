import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  color?: string;
  className?: string;
}

export function StatCard({ label, value, color, className }: StatCardProps) {
  return (
    <div className={cn("rounded-lg border border-border-default bg-bg-primary p-5", className)}>
      <div className={cn("text-[32px] font-bold", color || "text-text-primary")}>
        {value}
      </div>
      <div className="mt-1 text-sm text-text-secondary">{label}</div>
    </div>
  );
}
