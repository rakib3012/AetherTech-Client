"use client";

import { useState, type FormEvent } from "react";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import {
  useApproveAdminOrderReturnRestock,
  useCreateAdminOrderReturn,
  useUpdateAdminOrderReturn,
} from "@/lib/hooks/api/adminOrders";
import { formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderDetail,
  AdminOrderReturn,
  AdminOrderReturnOutcome,
  AdminOrderReturnReason,
} from "@/lib/types/adminOrderTypes";

const RMA_REASON_LABELS: Record<AdminOrderReturnReason, string> = {
  doa: "Dead on arrival",
  wrong_item: "Wrong item",
  changed_mind: "Changed mind",
  warranty_claim: "Warranty claim",
  other: "Other",
};
const RMA_OUTCOME_LABELS: Record<AdminOrderReturnOutcome, string> = {
  replaced: "Replaced",
  refunded: "Refunded",
  rejected: "Rejected",
  pending: "Pending",
};
const REASONS: readonly AdminOrderReturnReason[] = [
  "doa",
  "wrong_item",
  "changed_mind",
  "warranty_claim",
  "other",
];
const OUTCOMES: readonly AdminOrderReturnOutcome[] = [
  "pending",
  "replaced",
  "refunded",
  "rejected",
];

interface AdminOrderReturnSectionProps {
  order: AdminOrderDetail;
  canRecordReturn: boolean;
  canApproveRestock: boolean;
}

export function AdminOrderReturnSection({
  order,
  canRecordReturn,
  canApproveRestock,
}: AdminOrderReturnSectionProps) {
  const isPreShipment =
    order.status === "Pending" || order.status === "Hold";
  const [expanded, setExpanded] = useState(
    !isPreShipment || order.returns.length > 0,
  );
  const [itemId, setItemId] = useState("");
  const [reason, setReason] = useState<AdminOrderReturnReason>("doa");
  const [outcome, setOutcome] = useState<AdminOrderReturnOutcome>("pending");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [restockError, setRestockError] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editReason, setEditReason] = useState<AdminOrderReturnReason>("doa");
  const [editOutcome, setEditOutcome] = useState<AdminOrderReturnOutcome>("pending");
  const [editNote, setEditNote] = useState("");
  const [editError, setEditError] = useState<string | null>(null);

  const createReturn = useCreateAdminOrderReturn();
  const updateReturn = useUpdateAdminOrderReturn();
  const approveRestock = useApproveAdminOrderReturnRestock();

  const orderItemOptions = order.items.map((item) => ({
    value: String(item.id),
    label: `${item.name} · ${item.sku}`,
  }));

  const startEdit = (record: AdminOrderReturn) => {
    setEditingId(record.id);
    setEditReason(record.reason);
    setEditOutcome(record.outcome);
    setEditNote(record.note ?? "");
    setEditError(null);
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const parsedItemId = Number(itemId);
    if (!Number.isInteger(parsedItemId) || parsedItemId < 1) {
      setError("Select an item");
      return;
    }
    try {
      await createReturn.mutateAsync({
        orderId: order.id,
        payload: {
          order_item_id: parsedItemId,
          reason,
          outcome,
          note: note.trim() || null,
        },
      });
      setItemId("");
      setReason("doa");
      setOutcome("pending");
      setNote("");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.detail : "Could not save the RMA record.");
    }
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>, returnId: number) => {
    event.preventDefault();
    setEditError(null);
    try {
      await updateReturn.mutateAsync({
        orderId: order.id,
        returnId,
        payload: {
          reason: editReason,
          outcome: editOutcome,
          note: editNote.trim() || null,
        },
      });
      setEditingId(null);
    } catch (caught) {
      setEditError(caught instanceof ApiError ? caught.detail : "Could not save the RMA record.");
    }
  };

  const handleApproveRestock = async (returnId: number) => {
    setRestockError(null);
    setApprovingId(returnId);
    try {
      await approveRestock.mutateAsync({ orderId: order.id, returnId });
    } catch (caught) {
      setRestockError(
        caught instanceof ApiError
          ? caught.detail
          : "Restock is allowed only when the order is Returned and you have restock approval permission.",
      );
    } finally {
      setApprovingId(null);
    }
  };

  if (isPreShipment && order.returns.length === 0 && !expanded) {
    return (
      <div className="print:hidden">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setExpanded(true)}
        >
          + Add return / warranty note
        </Button>
      </div>
    );
  }

  return (
    <Card className="print:hidden">
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div>
          <CardTitle className="text-lg">
            <h2>Return &amp; Warranty Notes</h2>
          </CardTitle>
          <CardDescription>
            Return and warranty notes are recorded for reference only and never change the order status. Restocking requires a separate inspection approval.
          </CardDescription>
        </div>
        {isPreShipment && order.returns.length === 0 ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(false)}
          >
            Hide
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-5">
        {order.returns.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No return or warranty notes for this order.
          </p>
        ) : (
          <ul className="space-y-3">
            {order.returns.map((record) => {
              const isEditing = editingId === record.id;
              const canRestock =
                canApproveRestock && order.status === "Returned" && !record.restocked;
              return (
                <li key={record.id} className="rounded-md border border-border p-3 text-sm">
                  {isEditing ? (
                    <form
                      onSubmit={(event) => void handleUpdate(event, record.id)}
                      className="space-y-3"
                      noValidate
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor={`rma-edit-reason-${record.id}`}>
                            Return reason
                          </Label>
                          <Select
                            value={editReason}
                            items={RMA_REASON_LABELS}
                            onValueChange={(value) => {
                              if (value) {
                                setEditReason(value as AdminOrderReturnReason);
                              }
                            }}
                          >
                            <SelectTrigger id={`rma-edit-reason-${record.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {REASONS.map((value) => (
                                <SelectItem key={value} value={value}>
                                  {RMA_REASON_LABELS[value]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`rma-edit-outcome-${record.id}`}>
                            Outcome
                          </Label>
                          <Select
                            value={editOutcome}
                            items={RMA_OUTCOME_LABELS}
                            onValueChange={(value) => {
                              if (value) {
                                setEditOutcome(value as AdminOrderReturnOutcome);
                              }
                            }}
                          >
                            <SelectTrigger id={`rma-edit-outcome-${record.id}`}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {OUTCOMES.map((value) => (
                                <SelectItem key={value} value={value}>
                                  {RMA_OUTCOME_LABELS[value]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`rma-edit-note-${record.id}`}>RMA note (optional)</Label>
                        <Input
                          id={`rma-edit-note-${record.id}`}
                          value={editNote}
                          onChange={(event) => setEditNote(event.currentTarget.value)}
                        />
                      </div>
                      {editError ? (
                        <p role="alert" className="text-sm text-destructive">
                          {editError}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap gap-2">
                        <Button type="submit" size="sm" disabled={updateReturn.isPending}>
                          {updateReturn.isPending ? "Updating..." : "Save"}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-medium">
                            {record.item_name}{" "}
                            <span className="font-mono text-xs text-muted-foreground">
                              {record.item_sku}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {RMA_REASON_LABELS[record.reason]} · {RMA_OUTCOME_LABELS[record.outcome]}
                          </p>
                        </div>
                        {record.restocked ? (
                          <Badge variant="default">Restocked</Badge>
                        ) : null}
                      </div>
                      {record.note ? (
                        <p className="mt-2 whitespace-pre-wrap">{record.note}</p>
                      ) : null}
                      <p className="mt-2 text-xs text-muted-foreground">
                        Recorded by {record.created_by_name} ·{" "}
                        {formatDhakaDateTime(record.created_at)}
                      </p>
                      {canRecordReturn || canRestock ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {canRecordReturn ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => startEdit(record)}
                            >
                              Edit
                            </Button>
                          ) : null}
                          {canRestock ? (
                            <Button
                              type="button"
                              size="sm"
                              disabled={approveRestock.isPending && approvingId === record.id}
                              onClick={() => void handleApproveRestock(record.id)}
                            >
                              {approveRestock.isPending && approvingId === record.id
                                ? "Approving..."
                                : "Approve restock"}
                            </Button>
                          ) : null}
                        </div>
                      ) : null}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {restockError ? (
          <p role="alert" className="text-sm text-destructive">
            {restockError}
          </p>
        ) : null}

        {canRecordReturn ? (
          <form
            onSubmit={handleCreate}
            className="space-y-3 rounded-md border border-border p-3"
            noValidate
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="rma-item">Affected item</Label>
                <Select
                  value={itemId || null}
                  items={orderItemOptions}
                  onValueChange={(value) => setItemId(value ?? "")}
                >
                  <SelectTrigger id="rma-item">
                    <SelectValue placeholder="Select an item" />
                  </SelectTrigger>
                  <SelectContent>
                    {orderItemOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rma-reason">Return reason</Label>
                <Select
                  value={reason}
                  items={RMA_REASON_LABELS}
                  onValueChange={(value) => {
                    if (value) {
                      setReason(value as AdminOrderReturnReason);
                    }
                  }}
                >
                  <SelectTrigger id="rma-reason">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {REASONS.map((value) => (
                      <SelectItem key={value} value={value}>
                        {RMA_REASON_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rma-outcome">Outcome</Label>
                <Select
                  value={outcome}
                  items={RMA_OUTCOME_LABELS}
                  onValueChange={(value) => {
                    if (value) {
                      setOutcome(value as AdminOrderReturnOutcome);
                    }
                  }}
                >
                  <SelectTrigger id="rma-outcome">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OUTCOMES.map((value) => (
                      <SelectItem key={value} value={value}>
                        {RMA_OUTCOME_LABELS[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rma-note">RMA note (optional)</Label>
              <Input
                id="rma-note"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
              />
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button type="submit" size="sm" disabled={createReturn.isPending}>
              {createReturn.isPending ? "Saving note..." : "Add return / warranty note"}
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
