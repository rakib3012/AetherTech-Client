"use client";

import { useState } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useUpdateAdminOrderStatus } from "@/lib/hooks/api/adminOrders";
import type { AdminOrderDetail, AdminOrderStatus } from "@/lib/types/adminOrderTypes";

const DESTRUCTIVE_TARGETS: readonly AdminOrderStatus[] = ["Cancelled", "Fake"];

export function AdminOrderStatusActions({
  order,
  canUpdateStatus = true,
}: {
  order: AdminOrderDetail;
  canUpdateStatus?: boolean;
}) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const updateStatus = useUpdateAdminOrderStatus();

  const requiresAdminApprovalForHighValue =
    canUpdateStatus &&
    (order.status === "Pending" || order.status === "Hold") &&
    Number(order.total) >= 30000 &&
    !order.allowed_transitions.includes("Confirmed");

  const handleTransition = async (target: AdminOrderStatus) => {
    setError(null);
    setNotice(null);
    try {
      const updated = await updateStatus.mutateAsync({
        orderId: order.id,
        payload: { status: target, note: note.trim() || null },
      });
      setNote("");
      if (target === "Confirmed" && updated.status === "Hold") {
        const latestStatusEvent = [...updated.timeline]
          .reverse()
          .find((entry) => entry.event_type === "status_change");
        const transitionNote = latestStatusEvent?.detail ?? latestStatusEvent?.note;
        setNotice(
          transitionNote
            ? `Stock was not available, so the order stayed in Hold. ${transitionNote}`
            : "Stock was not available, so the order stayed in Hold.",
        );
      }
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.detail : "Could not change the order status.",
      );
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>Order status</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {order.allowed_transitions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No further status changes are allowed for your role.
          </p>
        ) : (
          <>
            <div className="space-y-2">
              <Label htmlFor="transition-note">Status change note (optional)</Label>
              <Input
                id="transition-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
                placeholder="Add context for this status change"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {order.allowed_transitions.map((target) => (
                <Button
                  key={target}
                  type="button"
                  variant={DESTRUCTIVE_TARGETS.includes(target) ? "destructive" : "outline"}
                  disabled={
                    updateStatus.isPending ||
                    (target === "Confirmed" && order.confirm_requires_call_log)
                  }
                  onClick={() => void handleTransition(target)}
                >
                  {target}
                </Button>
              ))}
            </div>
            {order.confirm_requires_call_log ? (
              <p
                role="status"
                className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200"
              >
                {order.confirm_blocked_reason ??
                  "Log a confirmation call before confirming orders of ৳10,000 or more."}
              </p>
            ) : null}
          </>
        )}
        {requiresAdminApprovalForHighValue ? (
          <p
            role="status"
            className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-900 dark:text-amber-200"
          >
            Orders of ৳30,000 or more require Admin or Super Admin approval to confirm.
          </p>
        ) : null}
        {updateStatus.isPending ? (
          <p className="text-sm text-muted-foreground">Updating...</p>
        ) : null}
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="rounded-md border border-border bg-muted/50 p-3 text-sm">
            {notice}
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
