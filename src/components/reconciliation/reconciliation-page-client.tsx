"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { finalizeReconciliation } from "@/actions/weekly-plans";
import { Check } from "lucide-react";

interface ReconciliationPageClientProps {
  planId: string;
  status: string;
  allReconciled: boolean;
}

export function ReconciliationPageClient({ planId, status, allReconciled }: ReconciliationPageClientProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleFinalize() {
    setLoading(true);
    try {
      await finalizeReconciliation(planId);
      toast("Week finalized successfully", "success");
      router.push("/history");
    } catch (err: unknown) {
      toast(err instanceof Error ? err.message : "Failed to finalize", "error");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  }

  if (status !== "reconciling") return null;

  return (
    <>
      <Button onClick={() => setShowConfirm(true)} disabled={!allReconciled} loading={loading}>
        <Check size={16} />
        Finalize Week
      </Button>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleFinalize}
        title="Finalize Week?"
        description="Commits marked for carry-forward will be copied to next week."
        confirmLabel="Finalize Week"
        loading={loading}
      />
    </>
  );
}
