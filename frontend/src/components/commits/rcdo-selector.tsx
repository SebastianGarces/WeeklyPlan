"use client";

import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Flag, Crosshair, CircleDot, Check, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

interface Outcome {
  id: string;
  name: string;
}

interface DefiningObjective {
  id: string;
  name: string;
  outcomes: Outcome[];
}

interface RallyCry {
  id: string;
  name: string;
  definingObjectives: DefiningObjective[];
}

interface RcdoSelectorProps {
  hierarchy: RallyCry[];
  onSelect: (outcomeId: string, path: { rcName: string; doName: string; outcomeName: string }) => void;
  onClose: () => void;
  selectedOutcomeId?: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function RcdoSelector({ hierarchy, onSelect, onClose, selectedOutcomeId }: RcdoSelectorProps) {
  const [selectedRc, setSelectedRc] = useState<RallyCry | null>(null);
  const [selectedDo, setSelectedDo] = useState<DefiningObjective | null>(null);
  const [selectedOutcome, setSelectedOutcome] = useState<Outcome | null>(null);
  const [search, setSearch] = useState("");

  const filteredHierarchy = useMemo(() => {
    if (!search) return hierarchy;
    const q = search.toLowerCase();

    return hierarchy.filter((rc) => {
      if (rc.name.toLowerCase().includes(q)) return true;
      return rc.definingObjectives.some((d) => {
        if (d.name.toLowerCase().includes(q)) return true;
        return d.outcomes.some((o) => o.name.toLowerCase().includes(q));
      });
    });
  }, [hierarchy, search]);

  const filteredDOs = useMemo(() => {
    if (!selectedRc) return [];
    const dos = selectedRc.definingObjectives;
    if (!search) return dos;
    const q = search.toLowerCase();
    return dos.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.outcomes.some((o) => o.name.toLowerCase().includes(q))
    );
  }, [selectedRc, search]);

  const filteredOutcomes = useMemo(() => {
    if (!selectedDo) return [];
    const outcomes = selectedDo.outcomes;
    if (!search) return outcomes;
    const q = search.toLowerCase();
    return outcomes.filter((o) => o.name.toLowerCase().includes(q));
  }, [selectedDo, search]);

  function handleConfirm() {
    if (selectedRc && selectedDo && selectedOutcome) {
      onSelect(selectedOutcome.id, {
        rcName: selectedRc.name,
        doName: selectedDo.name,
        outcomeName: selectedOutcome.name,
      });
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold text-text-primary">Link to RCDO Hierarchy</h2>
        <button onClick={onClose} className="text-text-muted hover:text-text-primary">
          <X size={20} />
        </button>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
        <Input
          placeholder="Search rally cries, objectives, outcomes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Rally Cries */}
      <SectionLabel>Rally Cry</SectionLabel>
      <div className="mb-4 space-y-1">
        {filteredHierarchy.map((rc) => (
          <SelectableItem
            key={rc.id}
            icon={<Flag size={16} />}
            label={rc.name}
            isSelected={selectedRc?.id === rc.id}
            onClick={() => {
              setSelectedRc(rc);
              setSelectedDo(null);
              setSelectedOutcome(null);
            }}
          />
        ))}
      </div>

      {/* Defining Objectives */}
      {selectedRc && (
        <>
          <SectionLabel>Defining Objective</SectionLabel>
          <div className="mb-4 space-y-1">
            {filteredDOs.map((d) => (
              <SelectableItem
                key={d.id}
                icon={<Crosshair size={16} />}
                label={d.name}
                isSelected={selectedDo?.id === d.id}
                onClick={() => {
                  setSelectedDo(d);
                  setSelectedOutcome(null);
                }}
              />
            ))}
          </div>
        </>
      )}

      {/* Outcomes */}
      {selectedDo && (
        <>
          <SectionLabel>Outcome</SectionLabel>
          <div className="mb-4 space-y-1">
            {filteredOutcomes.map((o) => (
              <SelectableItem
                key={o.id}
                icon={<CircleDot size={16} />}
                label={o.name}
                isSelected={selectedOutcome?.id === o.id}
                onClick={() => setSelectedOutcome(o)}
              />
            ))}
          </div>
        </>
      )}

      {/* Selected path */}
      {(selectedRc || selectedDo || selectedOutcome) && (
        <div className="mb-4 border-t border-border-default pt-3">
          <div className="flex items-center gap-1 text-xs text-text-muted">
            <span className="text-text-secondary">Selected:</span>
            {selectedRc && <span className="font-medium text-text-primary">{selectedRc.name}</span>}
            {selectedDo && (
              <>
                <ChevronRight size={12} />
                <span className="font-medium text-text-primary">{selectedDo.name}</span>
              </>
            )}
            {selectedOutcome && (
              <>
                <ChevronRight size={12} />
                <span className="font-medium text-accent-primary">{selectedOutcome.name}</span>
              </>
            )}
          </div>
        </div>
      )}

      <Button
        onClick={handleConfirm}
        className="w-full"
        disabled={!selectedRc || !selectedDo || !selectedOutcome}
      >
        Confirm Selection
      </Button>
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-1 text-xs font-semibold text-text-secondary">{children}</div>
  );
}

function SelectableItem({
  icon,
  label,
  isSelected,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors text-left",
        isSelected
          ? "bg-accent-primary-light text-accent-primary"
          : "text-text-primary hover:bg-bg-surface"
      )}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {isSelected && <Check size={16} />}
    </button>
  );
}
