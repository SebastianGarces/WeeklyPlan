"use client";

import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { getRallyCryImpact } from "@/actions/admin";

interface RcdoDeleteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  itemName: string;
  itemType: "Rally Cry" | "Defining Objective" | "Outcome";
  rallyCryId?: string;
}

export function RcdoDeleteDialog({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  itemType,
  rallyCryId,
}: RcdoDeleteDialogProps) {
  const [loading, setLoading] = useState(false);
  const [impact, setImpact] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && rallyCryId) {
      getRallyCryImpact(rallyCryId).then((data) => {
        setImpact(data.commitCount);
      });
    } else {
      setImpact(null);
    }
  }, [isOpen, rallyCryId]);

  async function handleConfirm() {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="mb-2 text-lg font-semibold text-text-primary">
        Delete {itemType}
      </h2>
      <p className="mb-1 text-sm text-text-secondary">
        Are you sure you want to delete <strong>{itemName}</strong>?
      </p>
      {impact !== null && impact > 0 && (
        <p className="mb-4 text-sm font-medium text-status-carry">
          {impact} commits will become unaligned.
        </p>
      )}
      {impact === 0 && (
        <p className="mb-4 text-sm text-text-muted">
          No commits are linked to this item.
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={handleConfirm} disabled={loading}>
          {loading ? "Deleting..." : "Delete"}
        </Button>
      </div>
    </Modal>
  );
}
