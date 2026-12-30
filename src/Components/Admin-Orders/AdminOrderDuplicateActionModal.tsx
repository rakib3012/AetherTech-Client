"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { AdminModal } from "@/Components/ui/admin-modal";
import { Button } from "@/Components/ui/button";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import {
  useCancelDuplicateOrder,
  useMergeDuplicateOrder,
} from "@/lib/hooks/api/adminOrders";

export type DuplicateQuickActionMode = "merge" | "cancel";

export interface DuplicateActionTarget {
  orderId: number;
  orderNumber: string;
  targetOrderId: number;
  targetOrderNumber: string;
  mode: DuplicateQuickActionMode;
}

interface AdminOrderDuplicateActionModalProps {
  target: DuplicateActionTarget | null;
  onClose: () => void;
}

export function AdminOrderDuplicateActionModal({
  target,
  onClose,
}: AdminOrderDuplicateActionModalProps) {
  const [note, setNote] = useState("");
  const mergeDuplicate = useMergeDuplicateOrder();
  const cancelDuplicate = useCancelDuplicateOrder();

  const isPending = mergeDuplicate.isPending || cancelDuplicate.isPending;

  const handleClose = () => {
    if (isPending) return;
    setNote("");
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || isPending) return;

    const trimmedNote = note.trim();

    try {
      if (target.mode === "merge") {
        await mergeDuplicate.mutateAsync({
          orderId: target.orderId,
          payload: {
            target_order_id: target.targetOrderId,
            note: trimmedNote || undefined,
          },
        });
        toast.success(
          `Merged #${target.orderNumber} into #${target.targetOrderNumber} and cancelled the duplicate.`,
        );
      } else {
        await cancelDuplicate.mutateAsync({
          orderId: target.orderId,
          payload: {
            note: trimmedNote || undefined,
          },
        });
        toast.success(`Cancelled duplicate order #${target.orderNumber}.`);
      }
      setNote("");
      onClose();
    } catch (error) {
      const fallback =
        target.mode === "merge"
          ? "Could not merge the duplicate order."
          : "Could not cancel the duplicate order.";
      toast.error(error instanceof ApiError ? error.detail : fallback);
    }
  };

  const isMerge = target?.mode === "merge";
  const title = !target
    ? ""
    : isMerge
      ? `Merge #${target.orderNumber} with #${target.targetOrderNumber}`
      : `Cancel duplicate #${target.orderNumber}`;
  const description = !target
    ? undefined
    : isMerge
      ? `Links this duplicate order to #${target.targetOrderNumber}, records a note on both timelines, and cancels this duplicate order (releasing any stock hold or restoring deducted stock).`
      : "Cancels this duplicate order through the state machine and releases any stock hold or restores deducted stock.";

  return (
    <AdminModal
      open={target !== null}
      onClose={handleClose}
      title={title}
      description={description}
      maxWidthClassName="max-w-lg"
    >
      <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="duplicate-action-note">Staff note (optional)</Label>
          <textarea
            id="duplicate-action-note"
            rows={3}
            maxLength={1000}
            value={note}
            disabled={isPending}
            onChange={(event) => setNote(event.currentTarget.value)}
            placeholder="Add context for the order timeline (max 1000 characters)"
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
          <p className="text-right text-xs text-muted-foreground tabular-nums">
            {note.length} / 1000
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant={isMerge ? "default" : "destructive"}
            disabled={isPending}
          >
            {isPending
              ? isMerge
                ? "Merging..."
                : "Cancelling..."
              : isMerge
                ? `Merge with #${target?.targetOrderNumber ?? ""}`
                : "Cancel duplicate"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}
