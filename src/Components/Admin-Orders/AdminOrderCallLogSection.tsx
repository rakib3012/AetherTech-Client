"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import { useAddAdminOrderCallLog } from "@/lib/hooks/api/adminOrders";
import { formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderCallLog,
  AdminOrderCallLogOutcome,
} from "@/lib/types/adminOrderTypes";

const OUTCOME_LABELS: Record<AdminOrderCallLogOutcome, string> = {
  confirmed: "Confirmed by customer",
  no_answer: "No answer",
  unreachable: "Phone unreachable",
  callback_requested: "Callback requested",
  cancelled_by_customer: "Cancelled by customer",
  wrong_number: "Wrong number",
};

const OUTCOME_VARIANTS: Record<
  AdminOrderCallLogOutcome,
  "default" | "secondary" | "outline" | "destructive"
> = {
  confirmed: "default",
  no_answer: "secondary",
  unreachable: "outline",
  callback_requested: "secondary",
  cancelled_by_customer: "destructive",
  wrong_number: "destructive",
};

const OUTCOME_OPTIONS: readonly { value: AdminOrderCallLogOutcome; label: string }[] = [
  { value: "confirmed", label: OUTCOME_LABELS.confirmed },
  { value: "no_answer", label: OUTCOME_LABELS.no_answer },
  { value: "unreachable", label: OUTCOME_LABELS.unreachable },
  { value: "callback_requested", label: OUTCOME_LABELS.callback_requested },
  { value: "cancelled_by_customer", label: OUTCOME_LABELS.cancelled_by_customer },
  { value: "wrong_number", label: OUTCOME_LABELS.wrong_number },
];

const TEXTAREA_CLASSES =
  "flex min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

interface AdminOrderCallLogSectionProps {
  orderId: number;
  callLogs: AdminOrderCallLog[];
  canLogCall: boolean;
  requiresCallLog: boolean;
}

export function AdminOrderCallLogSection({
  orderId,
  callLogs,
  canLogCall,
  requiresCallLog,
}: AdminOrderCallLogSectionProps) {
  const [outcome, setOutcome] = useState<AdminOrderCallLogOutcome>("confirmed");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const addCallLog = useAddAdminOrderCallLog(orderId);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmedNote = note.trim();
    try {
      await addCallLog.mutateAsync({
        outcome,
        note: trimmedNote || null,
      });
      setNote("");
      toast.success("Call log recorded.");
    } catch (caught) {
      const message =
        caught instanceof ApiError
          ? caught.detail
          : "Could not record the call log. Please try again.";
      setError(message);
      toast.error(message);
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle className="text-lg">
          <h2>Call confirmation log</h2>
        </CardTitle>
        {requiresCallLog ? (
          <span className="inline-flex items-center rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
            Call log required before Confirm
          </span>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {canLogCall ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-3 rounded-md border border-border p-3"
            noValidate
          >
            <div className="space-y-1.5">
              <Label htmlFor="call-log-outcome">Call outcome</Label>
              <Select
                value={outcome}
                items={OUTCOME_OPTIONS}
                onValueChange={(value) => {
                  if (value) {
                    setOutcome(value);
                  }
                }}
              >
                <SelectTrigger id="call-log-outcome">
                  <SelectValue placeholder="Select outcome" />
                </SelectTrigger>
                <SelectContent>
                  {OUTCOME_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="call-log-note">Call note (optional)</Label>
              <textarea
                id="call-log-note"
                rows={2}
                maxLength={1000}
                className={TEXTAREA_CLASSES}
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
                placeholder="Summary of the call with the customer"
              />
            </div>

            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end">
              <Button type="submit" disabled={addCallLog.isPending}>
                {addCallLog.isPending ? "Logging call..." : "Log call"}
              </Button>
            </div>
          </form>
        ) : null}

        {callLogs.length === 0 ? (
          <p className="text-sm text-muted-foreground">No confirmation calls logged yet.</p>
        ) : (
          <ul className="space-y-3">
            {callLogs.map((entry) => (
              <li key={entry.id} className="rounded-md border border-border p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant={OUTCOME_VARIANTS[entry.outcome]}>
                    {OUTCOME_LABELS[entry.outcome]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {entry.admin_name} · {formatDhakaDateTime(entry.called_at)}
                  </span>
                </div>
                {entry.note ? (
                  <p className="mt-2 whitespace-pre-wrap text-muted-foreground">{entry.note}</p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
