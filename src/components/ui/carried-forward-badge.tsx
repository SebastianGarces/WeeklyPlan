import { Badge } from "@/components/ui/badge";
import { formatWeekRange } from "@/lib/week";

interface CarriedForwardBadgeProps {
  sourceWeekStart: string | null;
}

export function CarriedForwardBadge({ sourceWeekStart }: CarriedForwardBadgeProps) {
  if (!sourceWeekStart) return null;

  return (
    <Badge variant="carry">
      Carried from {formatWeekRange(sourceWeekStart)}
    </Badge>
  );
}
