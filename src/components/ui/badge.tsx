"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center gap-1.5 font-semibold", {
  variants: {
    variant: {
      // Status badges (pill shape)
      draft:
        "rounded-full px-3 py-1 text-xs bg-status-draft-bg text-status-draft",
      locked:
        "rounded-full px-3 py-1 text-xs bg-status-locked-bg text-status-locked",
      reconciling:
        "rounded-full px-3 py-1 text-xs bg-status-reconciling-bg text-status-reconciling",
      reconciled:
        "rounded-full px-3 py-1 text-xs bg-status-reconciled-bg text-status-reconciled",
      carry:
        "rounded-full px-3 py-1 text-xs bg-status-carry-bg text-status-carry",
      // Priority badge
      priority:
        "rounded px-2 py-0.5 text-xs bg-accent-primary-light text-accent-primary",
      // Chess category badges
      strategic:
        "rounded px-2 py-0.5 text-xs bg-[#EFF6FF] text-chess-strategic",
      operational:
        "rounded px-2 py-0.5 text-xs bg-[#FFFBEB] text-chess-operational",
      development:
        "rounded px-2 py-0.5 text-xs bg-[#ECFDF5] text-chess-development",
      // Effort badge
      effort:
        "rounded px-2 py-0.5 text-xs border border-border-default text-text-secondary",
    },
  },
  defaultVariants: {
    variant: "draft",
  },
});

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

const statusVariants = [
  "draft",
  "locked",
  "reconciling",
  "reconciled",
  "carry",
];

const dotColors: Record<string, string> = {
  draft: "bg-status-draft",
  locked: "bg-status-locked",
  reconciling: "bg-status-reconciling",
  reconciled: "bg-status-reconciled",
  carry: "bg-status-carry",
};

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  const showDot = statusVariants.includes(variant || "draft");

  return (
    <span className={cn(badgeVariants({ variant, className }))} {...props}>
      {showDot && (
        <span
          className={cn(
            "inline-block h-2 w-2 rounded-full",
            dotColors[variant || "draft"]
          )}
        />
      )}
      {children}
    </span>
  );
}

export { badgeVariants };
