"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { finalizeReconciliation } from "@/actions/weekly-plans";
import { Check } from "lucide-react";

interface ReconciliationPageClientProps {
  planId: string;
  status: string;
  allReconciled: boolean;
}

export function ReconciliationPageClient({ planId, status, allReconciled }: ReconciliationPageClientProps) {
  const router = useRouter();

  async function handleFinalize() {
    try {
      await finalizeReconciliation(planId);
      router.push("/history");
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to finalize");
    }
  }

  if (status !== "reconciling") return null;

  return (
    <Button onClick={handleFinalize} disabled={!allReconciled}>
      <Check size={16} />
      Finalize Week
    </Button>
  );
}
