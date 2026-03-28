import { apiServer } from "@/lib/api/server";
import { PageHeader } from "@/components/layout/page-header";
import { PersonalStatsBar } from "@/components/analytics/personal-stats-bar";
import { CompletionTrend } from "@/components/analytics/completion-trend";
import { FocusEvolution } from "@/components/analytics/focus-evolution";
import { TopOutcomes } from "@/components/analytics/top-outcomes";
import { WeeklyTrendGrid } from "@/components/analytics/weekly-trend-grid";
import type { PersonalAnalytics } from "@/lib/api/types";

export default async function AnalyticsPage() {
  const analytics = await apiServer<PersonalAnalytics>("/api/plans/analytics");

  return (
    <div>
      <PageHeader
        title="My Analytics"
        subtitle="Personal performance trends and insights"
      />

      <PersonalStatsBar
        avgCompletion={analytics.averageCompletion}
        avgAlignment={analytics.averageAlignment}
        totalCommits={analytics.totalCommitsAllTime}
        streakCount={analytics.streakCount}
      />

      <div className="grid grid-cols-2 gap-4 mb-4">
        <CompletionTrend history={analytics.weeklyHistory} />
        <FocusEvolution trend={analytics.focusTrend} />
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <TopOutcomes outcomes={analytics.topOutcomes} />
        <WeeklyTrendGrid history={analytics.weeklyHistory} />
      </div>
    </div>
  );
}
