import {
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  CheckCircle,
} from "lucide-react";
import type { AiInsight } from "@/lib/api/types";

interface AiInsightsPanelProps {
  insights: AiInsight[];
}

const categoryConfig: Record<
  AiInsight["category"],
  { icon: typeof TrendingUp; label: string }
> = {
  team_trend: { icon: TrendingUp, label: "Team Trend" },
  member_alert: { icon: AlertTriangle, label: "Member Alert" },
  recommendation: { icon: Lightbulb, label: "Recommendation" },
  positive: { icon: CheckCircle, label: "Positive" },
};

const severityColors: Record<AiInsight["severity"], string> = {
  info: "text-blue-500 bg-blue-500/10 border-blue-500/20",
  warning: "text-amber-500 bg-amber-500/10 border-amber-500/20",
  critical: "text-red-500 bg-red-500/10 border-red-500/20",
};

const severityIconColors: Record<AiInsight["severity"], string> = {
  info: "text-blue-500",
  warning: "text-amber-500",
  critical: "text-red-500",
};

export function AiInsightsPanel({ insights }: AiInsightsPanelProps) {
  if (insights.length === 0) {
    return (
      <p className="py-4 text-center text-sm text-text-muted">
        No insights available for this week.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {insights.map((insight, index) => {
        const config = categoryConfig[insight.category] || categoryConfig.team_trend;
        const IconComponent = config.icon;
        const iconColor = severityIconColors[insight.severity] || severityIconColors.info;
        const badgeColor = severityColors[insight.severity] || severityColors.info;

        return (
          <div
            key={`${insight.category}-${index}`}
            className={`rounded-md border p-4 transition-colors ${badgeColor}`}
          >
            <div className="flex items-start gap-3">
              <IconComponent
                size={18}
                className={`mt-0.5 shrink-0 ${iconColor}`}
              />
              <div className="min-w-0 flex-1">
                <span className="text-sm font-semibold text-text-primary">
                  {insight.message}
                </span>
                <p className="mt-1 text-xs text-text-muted">
                  {insight.detail}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
