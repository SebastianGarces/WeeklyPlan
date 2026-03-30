"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { suggestCommitsAction } from "@/actions/ai";
import { createCommitAction } from "@/actions/commits";
import type { CommitSuggestion } from "@/lib/api/types";
import { Sparkles, X, Plus, ChevronRight } from "lucide-react";

interface AiSuggestionsPanelProps {
  planId: string;
  onCommitAdded: () => void;
  autoFetch?: boolean;
}

const categoryLabels: Record<string, string> = {
  strategic: "Strategic",
  operational: "Operational",
  development: "Development",
};

export function AiSuggestionsPanel({ planId, onCommitAdded, autoFetch = false }: AiSuggestionsPanelProps) {
  const [suggestions, setSuggestions] = useState<CommitSuggestion[]>([]);
  const [summary, setSummary] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(autoFetch);
  const [addingIndex, setAddingIndex] = useState<number | null>(null);
  const hasFetched = useRef(false);

  useEffect(() => {
    if (autoFetch && !hasFetched.current) {
      hasFetched.current = true;
      handleGetSuggestions();
    }
  }, [autoFetch]);

  async function handleGetSuggestions() {
    setIsOpen(true);
    setLoading(true);
    setError(null);
    setSuggestions([]);
    setSummary("");

    try {
      const response = await suggestCommitsAction(planId);
      setSuggestions(response.suggestions);
      setSummary(response.summary);
    } catch {
      setError("Suggestions unavailable — try again later");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddToPlan(suggestion: CommitSuggestion, index: number) {
    setAddingIndex(index);
    try {
      await createCommitAction({
        weeklyPlanId: planId,
        title: suggestion.title,
        description: suggestion.description,
        outcomeId: suggestion.outcomeId,
        chessCategory: suggestion.chessCategory,
        effortSize: suggestion.effortSize,
      });
      // Remove the added suggestion from the list
      setSuggestions((prev) => prev.filter((_, i) => i !== index));
      onCommitAdded();
    } catch {
      // Silently fail - the commit action handles its own errors
    } finally {
      setAddingIndex(null);
    }
  }

  function handleDismiss() {
    setIsOpen(false);
    setSuggestions([]);
    setSummary("");
    setError(null);
  }

  if (!isOpen) {
    return null;
  }

  return (
    <div className="rounded-lg border border-accent-primary/20 bg-accent-primary/5 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-accent-primary" />
          <h3 className="text-sm font-semibold text-text-primary">AI Suggestions</h3>
        </div>
        <button
          onClick={handleDismiss}
          className="rounded p-1 text-text-muted transition-colors hover:bg-bg-surface hover:text-text-primary"
        >
          <X size={16} />
        </button>
      </div>

      {loading && (
        <div>
          <p className="mb-3 text-sm text-text-muted">Generating suggestions...</p>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-md border border-border-default bg-bg-primary p-4">
                <Skeleton className="mb-2 h-4 w-3/4" />
                <Skeleton className="mb-3 h-3 w-full" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-status-carry/20 bg-status-carry/5 p-4">
          <p className="text-sm text-status-carry">{error}</p>
          <Button
            onClick={handleGetSuggestions}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}

      {!loading && !error && suggestions.length > 0 && (
        <>
          {summary && (
            <p className="mb-3 text-sm text-text-secondary">{summary}</p>
          )}
          <div className="space-y-3">
            {suggestions.map((suggestion, index) => (
              <div
                key={`${suggestion.title}-${index}`}
                className="rounded-md border border-border-default bg-bg-primary p-4 transition-colors hover:border-border-strong"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-text-primary">
                      {suggestion.title}
                    </h4>
                    {suggestion.description && (
                      <p className="mt-1 text-xs text-text-muted line-clamp-2">
                        {suggestion.description}
                      </p>
                    )}
                    {suggestion.outcomeName && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-text-muted">
                        <ChevronRight size={12} />
                        <span className="text-accent-primary">{suggestion.outcomeName}</span>
                      </div>
                    )}
                    <div className="mt-2 flex items-center gap-2">
                      {suggestion.chessCategory && (
                        <Badge
                          variant={suggestion.chessCategory as "strategic" | "operational" | "development"}
                        >
                          {categoryLabels[suggestion.chessCategory] || suggestion.chessCategory}
                        </Badge>
                      )}
                      {suggestion.effortSize && (
                        <Badge variant="effort">{suggestion.effortSize}</Badge>
                      )}
                    </div>
                    {suggestion.rationale && (
                      <p className="mt-2 text-xs italic text-text-muted">
                        {suggestion.rationale}
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={() => handleAddToPlan(suggestion, index)}
                    variant="outline"
                    size="sm"
                    disabled={addingIndex === index}
                    loading={addingIndex === index}
                  >
                    <Plus size={14} />
                    Add to Plan
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!loading && !error && suggestions.length === 0 && isOpen && (
        <div className="py-4 text-center">
          <p className="text-sm text-text-muted">No suggestions available.</p>
          <Button
            onClick={handleGetSuggestions}
            variant="outline"
            size="sm"
            className="mt-2"
          >
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}
