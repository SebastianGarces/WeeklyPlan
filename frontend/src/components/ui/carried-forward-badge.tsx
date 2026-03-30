import { Badge } from "@/components/ui/badge";
import { formatWeekRange } from "@/lib/week";

interface CarriedForwardBadgeProps {
  sourceWeekStart: string | null;
  count?: number;
}

export function CarriedForwardBadge({ sourceWeekStart, count }: CarriedForwardBadgeProps) {
  if (!sourceWeekStart) return null;

  if (count !== undefined && count >= 2) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold bg-amber-100 text-amber-800">
        <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
        Carried forward {count}x
      </span>
    );
  }

  return (
    <Badge variant="carry">
      Carried from {formatWeekRange(sourceWeekStart)}
    </Badge>
  );
}
