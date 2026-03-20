"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { startReconciliation } from "@/actions/weekly-plans";
import { GitPullRequest } from "lucide-react";

interface PlanPageClientProps {
  planId: string;
  status: string;
}

export function PlanPageClient({ planId, status }: PlanPageClientProps) {
  const router = useRouter();

  async function handleStartReconciliation() {
    try {
      await startReconciliation(planId);
      router.push("/reconciliation");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to start reconciliation");
    }
  }

  if (status !== "locked") return null;

  return (
    <Button onClick={handleStartReconciliation}>
      <GitPullRequest size={16} />
      Start Reconciliation
    </Button>
  );
}
