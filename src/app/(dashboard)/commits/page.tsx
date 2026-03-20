import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getOrCreateWeeklyPlan } from "@/actions/weekly-plans";
import { getCurrentWeekStart, formatWeekRange } from "@/lib/week";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { CommitsPageClient } from "@/components/commits/commits-page-client";

export default async function CommitsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const weekStart = getCurrentWeekStart();
  const plan = await getOrCreateWeeklyPlan(weekStart);

  const statusVariant = plan.status as "draft" | "locked" | "reconciling" | "reconciled";

  return (
    <div>
      <PageHeader
        title="Weekly Commits"
        subtitle={formatWeekRange(weekStart)}
        badge={<Badge variant={statusVariant}>{plan.status.toUpperCase()}</Badge>}
      >
        <CommitsPageClient plan={plan} />
      </PageHeader>
    </div>
  );
}
