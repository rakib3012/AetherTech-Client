"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useAddAdminOrderNote } from "@/lib/hooks/api/adminOrders";
import { en } from "@/lib/i18n/en";
import { formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type { AdminOrderDetail } from "@/lib/types/adminOrderTypes";

const copy = en.adminOrders.detail;

interface AdminOrderNotesSectionProps {
  order: AdminOrderDetail;
  canAddNote: boolean;
}

export function AdminOrderNotesSection({ order, canAddNote }: AdminOrderNotesSectionProps) {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const addNote = useAddAdminOrderNote();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const trimmed = note.trim();
    if (!trimmed) {
      setError(copy.noteError);
      return;
    }
    try {
      await addNote.mutateAsync({ orderId: order.id, payload: { note: trimmed } });
      setNote("");
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.detail : copy.noteError);
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader>
        <CardTitle className="text-lg">
          <h2>{copy.notesHeading}</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {order.notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">{copy.notesEmpty}</p>
        ) : (
          <ul className="space-y-3">
            {order.notes.map((entry) => (
              <li key={entry.id} className="rounded-md border border-border p-3 text-sm">
                <p className="whitespace-pre-wrap">{entry.note}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {entry.admin_name} · {formatDhakaDateTime(entry.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}

        {canAddNote ? (
          <form onSubmit={handleSubmit} className="space-y-2" noValidate>
            <Label htmlFor="order-note">{copy.noteLabel}</Label>
            <div className="flex flex-wrap gap-2">
              <Input
                id="order-note"
                className="min-w-48 flex-1"
                value={note}
                onChange={(event) => setNote(event.currentTarget.value)}
                placeholder={copy.notePlaceholder}
              />
              <Button type="submit" disabled={addNote.isPending}>
                {addNote.isPending ? copy.addingNote : copy.addNote}
              </Button>
            </div>
            {error ? (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            ) : null}
          </form>
        ) : null}
      </CardContent>
    </Card>
  );
}
