import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getUserWeeklyPlans } from "@/actions/weekly-plans";
import { getCurrentWeekStart } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { WeekCard } from "@/components/history/week-card";

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const plans = await getUserWeeklyPlans();
  const currentWeek = getCurrentWeekStart();

  return (
    <div>
      <PageHeader
        title="Week History"
        subtitle="Review your past weekly plans and completion trends"
      />

      {plans.length === 0 ? (
        <p className="text-sm text-text-muted">No weekly plans yet.</p>
      ) : (
        <div className="space-y-3">
          {plans.map((week) => (
            <WeekCard
              key={week.id}
              week={week}
              isCurrentWeek={week.weekStartDate === currentWeek}
            />
          ))}
        </div>
      )}
    </div>
  );
}
