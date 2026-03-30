"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { startReconciliationAction } from "@/actions/plans";
import { GitPullRequest } from "lucide-react";

interface PlanPageClientProps {
  planId: string;
  status: string;
}

export function PlanPageClient({ planId, status }: PlanPageClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleStartReconciliation() {
    setLoading(true);
    try {
      await startReconciliationAction(planId);
      toast("Reconciliation started", "success");
      router.push("/reconciliation");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to start reconciliation", "error");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  }

  if (status !== "locked") return null;

  return (
    <>
      <Button onClick={() => setShowConfirm(true)}>
        <GitPullRequest size={16} />
        Start Reconciliation
      </Button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleStartReconciliation}
        title="Start Reconciliation?"
        description="You'll review each commit and mark it as Done, Partial, or Not Done."
        confirmLabel="Start Reconciliation"
        loading={loading}
      />
    </>
  );
}
