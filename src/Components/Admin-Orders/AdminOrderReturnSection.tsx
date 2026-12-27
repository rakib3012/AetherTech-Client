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
import { en } from "@/lib/i18n/en";
import { formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderDetail,
  AdminOrderReturn,
  AdminOrderReturnOutcome,
  AdminOrderReturnReason,
} from "@/lib/types/adminOrderTypes";

const copy = en.adminOrders.detail;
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
      setError(copy.rmaChooseItem);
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
      setError(caught instanceof ApiError ? caught.detail : copy.rmaError);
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
      setEditError(caught instanceof ApiError ? caught.detail : copy.rmaError);
    }
  };

  const handleApproveRestock = async (returnId: number) => {
    setRestockError(null);
    setApprovingId(returnId);
    try {
      await approveRestock.mutateAsync({ orderId: order.id, returnId });
    } catch (caught) {
      setRestockError(caught instanceof ApiError ? caught.detail : copy.rmaRestockError);
    } finally {
      setApprovingId(null);
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>{copy.rmaHeading}</h2>
        </CardTitle>
        <CardDescription>{copy.rmaHint}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {order.returns.length === 0 ? (
          <p className="text-sm text-muted-foreground">{copy.rmaEmpty}</p>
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
                            {copy.rmaReasonLabel}
                          </Label>
                          <Select
                            value={editReason}
                            items={copy.rmaReasons}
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
                                  {copy.rmaReasons[value]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`rma-edit-outcome-${record.id}`}>
                            {copy.rmaOutcomeLabel}
                          </Label>
                          <Select
                            value={editOutcome}
                            items={copy.rmaOutcomes}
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
                                  {copy.rmaOutcomes[value]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`rma-edit-note-${record.id}`}>{copy.rmaNoteLabel}</Label>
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
                          {updateReturn.isPending ? copy.rmaUpdating : copy.rmaSaveEdit}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingId(null)}
                        >
                          {copy.rmaCancelEdit}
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
                            {copy.rmaReasons[record.reason]} · {copy.rmaOutcomes[record.outcome]}
                          </p>
                        </div>
                        {record.restocked ? (
                          <Badge variant="default">{copy.rmaRestocked}</Badge>
                        ) : null}
                      </div>
                      {record.note ? (
                        <p className="mt-2 whitespace-pre-wrap">{record.note}</p>
                      ) : null}
                      <p className="mt-2 text-xs text-muted-foreground">
                        {copy.rmaCreatedBy(record.created_by_name)} ·{" "}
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
                              {copy.rmaEdit}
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
                                ? copy.rmaApproving
                                : copy.rmaApproveRestock}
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
                <Label htmlFor="rma-item">{copy.rmaItemLabel}</Label>
                <Select
                  value={itemId || null}
                  items={orderItemOptions}
                  onValueChange={(value) => setItemId(value ?? "")}
                >
                  <SelectTrigger id="rma-item">
                    <SelectValue placeholder={copy.rmaChooseItem} />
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
                <Label htmlFor="rma-reason">{copy.rmaReasonLabel}</Label>
                <Select
                  value={reason}
                  items={copy.rmaReasons}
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
                        {copy.rmaReasons[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rma-outcome">{copy.rmaOutcomeLabel}</Label>
                <Select
                  value={outcome}
                  items={copy.rmaOutcomes}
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
                        {copy.rmaOutcomes[value]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rma-note">{copy.rmaNoteLabel}</Label>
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
              {createReturn.isPending ? copy.rmaAdding : copy.rmaAdd}
            </Button>
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
