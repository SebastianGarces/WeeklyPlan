import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  color?: string;
  className?: string;
  trend?: number;
  trendSuffix?: string;
}

export function StatCard({ label, value, color, className, trend, trendSuffix }: StatCardProps) {
  return (
    <div className={cn("rounded-lg border border-border-default bg-bg-primary p-5", className)}>
      <div className={cn("text-[32px] font-bold", color || "text-text-primary")}>
        {value}
      </div>
      <div className="mt-1 text-sm text-text-secondary">{label}</div>
      {trend !== undefined && trend !== 0 && (
        trend > 0 ? (
          <div className="mt-1 flex items-center gap-1 text-xs text-status-reconciled">
            <TrendingUp size={12} />+{trend}{trendSuffix || ""}
          </div>
        ) : (
          <div className="mt-1 flex items-center gap-1 text-xs text-status-carry">
            <TrendingDown size={12} />{trend}{trendSuffix || ""}
          </div>
        )
      )}
    </div>
  );
}
