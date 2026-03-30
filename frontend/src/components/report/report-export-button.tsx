"use client";

import { Printer } from "lucide-react";

export function ReportExportButton() {
  return (
    <button
      onClick={() => window.print()}
      data-print-hide
      className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-bg-primary px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-surface"
    >
      <Printer size={16} />
      Print / Export
    </button>
  );
}
