"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { updatePlanReflection } from "@/actions/weekly-plans";

interface ReconciliationReflectionProps {
  planId: string;
  initialNotes: string | null;
  isReconciling: boolean;
}

function parseNotes(raw: string | null): { wentWell: string; improve: string } {
  if (!raw) return { wentWell: "", improve: "" };
  try {
    const parsed = JSON.parse(raw);
    return {
      wentWell: parsed.wentWell || "",
      improve: parsed.improve || "",
    };
  } catch {
    // Backward compat: treat plain text as "went well"
    return { wentWell: raw, improve: "" };
  }
}

export function ReconciliationReflection({ planId, initialNotes, isReconciling }: ReconciliationReflectionProps) {
  const initial = parseNotes(initialNotes);
  const [wentWell, setWentWell] = useState(initial.wentWell);
  const [improve, setImprove] = useState(initial.improve);

  async function handleBlur() {
    try {
      await updatePlanReflection(planId, JSON.stringify({ wentWell, improve }));
    } catch {
      // silent fail on reflection save
    }
  }

  return (
    <div className="mt-8 rounded-lg border border-border-default bg-bg-primary p-5">
      <div className="mb-4 flex items-center gap-2">
        <BookOpen size={18} className="text-accent-primary" />
        <h3 className="text-sm font-semibold text-text-primary">Weekly Reflection</h3>
      </div>

      {isReconciling ? (
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              What went well this week?
            </label>
            <Textarea
              placeholder="Describe what worked well, wins, and successes..."
              value={wentWell}
              onChange={(e) => setWentWell(e.target.value)}
              onBlur={handleBlur}
              className="min-h-[80px]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-text-secondary">
              What can be improved?
            </label>
            <Textarea
              placeholder="Identify areas for growth and improvement..."
              value={improve}
              onChange={(e) => setImprove(e.target.value)}
              onBlur={handleBlur}
              className="min-h-[80px]"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {wentWell ? (
            <div>
              <p className="mb-1 text-xs font-medium text-text-secondary">What went well</p>
              <p className="text-sm text-text-primary">{wentWell}</p>
            </div>
          ) : null}
          {improve ? (
            <div>
              <p className="mb-1 text-xs font-medium text-text-secondary">What can be improved</p>
              <p className="text-sm text-text-primary">{improve}</p>
            </div>
          ) : null}
          {!wentWell && !improve && (
            <p className="text-sm text-text-muted">No reflection notes recorded.</p>
          )}
        </div>
      )}
    </div>
  );
}
