"use client";

import { Check, Copy, RefreshCw, Send, Truck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { ApiError } from "@/lib/api/client";
import {
  useDispatchOrderToCourier,
  useSyncConsignment,
} from "@/lib/hooks/api/courier";
import {
  formatBdt,
  formatDhakaDateTime,
  ORDER_STATUSES,
} from "@/lib/orders/adminOrderState";
import type {
  AdminOrderDetail,
  AdminOrderStatus,
} from "@/lib/types/adminOrderTypes";
import type { CourierEventRead } from "@/lib/types/courierTypes";

interface AdminOrderCourierCardProps {
  order: AdminOrderDetail;
  canDispatch: boolean;
}

const EVENT_SOURCE_LABELS: Record<CourierEventRead["source"], string> = {
  create: "Created",
  webhook: "Webhook",
  poll: "Poll",
};

function isAdminOrderStatus(value: string): value is AdminOrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

function getActionErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your admin session has expired. Please sign in again.";
    }
    if (error.status === 403) {
      return "You do not have permission to perform this courier action.";
    }
    return error.detail || fallback;
  }
  return fallback;
}

function isNonZeroDecimal(value: string | null | undefined): boolean {
  if (!value) return false;
  const normalized = value.replace(/[^0-9]/g, "");
  return normalized.length > 0 && /[1-9]/.test(normalized);
}

export function AdminOrderCourierCard({
  order,
  canDispatch,
}: AdminOrderCourierCardProps) {
  const [copied, setCopied] = useState(false);
  const dispatchOrder = useDispatchOrderToCourier();
  const syncConsignment = useSyncConsignment();

  const consignment = order.consignment ?? null;

  const handleCopyTracking = async (trackingCode: string) => {
    try {
      await navigator.clipboard.writeText(trackingCode);
      setCopied(true);
      toast.success("Tracking code copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy tracking code.");
    }
  };

  const handleDispatch = async () => {
    try {
      await dispatchOrder.mutateAsync(order.id);
      toast.success("Order dispatched to Steadfast.");
    } catch (error) {
      toast.error(
        getActionErrorMessage(error, "Could not send order to Steadfast."),
      );
    }
  };

  const handleSync = async (consignmentDbId: number) => {
    try {
      await syncConsignment.mutateAsync(consignmentDbId);
      toast.success("Courier status synced.");
    } catch (error) {
      toast.error(
        getActionErrorMessage(error, "Could not sync courier status."),
      );
    }
  };

  return (
    <Card className="print:hidden">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-muted-foreground" aria-hidden="true" />
          <CardTitle className="text-lg">
            <h2>Steadfast courier</h2>
          </CardTitle>
        </div>

        {consignment && canDispatch ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={syncConsignment.isPending}
            onClick={() => void handleSync(consignment.id)}
          >
            <RefreshCw
              className={`size-3.5 ${syncConsignment.isPending ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {syncConsignment.isPending ? "Syncing..." : "Sync status"}
          </Button>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-4 text-sm">
        {!consignment ? (
          order.status === "Confirmed" ? (
            <div className="space-y-3 rounded-md border border-amber-500/35 bg-amber-500/10 p-3.5">
              <p className="font-medium text-amber-900 dark:text-amber-200">
                Not yet sent to Steadfast.
              </p>
              <p className="text-xs text-muted-foreground">
                This order is confirmed but does not have a Steadfast
                consignment yet.
              </p>
              {canDispatch ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={dispatchOrder.isPending}
                  onClick={() => void handleDispatch()}
                >
                  <Send className="size-3.5" aria-hidden="true" />
                  {dispatchOrder.isPending
                    ? "Sending to Steadfast..."
                    : "Send to Steadfast"}
                </Button>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Courier consignment will be created once the order is confirmed.
            </p>
          )
        ) : (
          <>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Consignment ID
                </dt>
                <dd className="font-mono font-medium">
                  {consignment.consignment_id}
                </dd>
              </div>

              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Tracking code
                </dt>
                <dd className="flex items-center gap-1.5 font-mono font-medium">
                  {consignment.tracking_code ? (
                    <>
                      <span className="truncate">
                        {consignment.tracking_code}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-7 shrink-0"
                        aria-label="Copy tracking code"
                        onClick={() =>
                          void handleCopyTracking(consignment.tracking_code!)
                        }
                      >
                        {copied ? (
                          <Check
                            className="size-3.5 text-emerald-600"
                            aria-hidden="true"
                          />
                        ) : (
                          <Copy className="size-3.5" aria-hidden="true" />
                        )}
                      </Button>
                    </>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </dd>
              </div>

              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Raw status
                </dt>
                <dd className="font-mono text-xs">{consignment.raw_status}</dd>
              </div>

              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Mapped status
                </dt>
                <dd>
                  {consignment.mapped_status ? (
                    isAdminOrderStatus(consignment.mapped_status) ? (
                      <AdminOrderStatusBadge
                        status={consignment.mapped_status}
                      />
                    ) : (
                      <Badge variant="secondary">
                        {consignment.mapped_status}
                      </Badge>
                    )
                  ) : (
                    <Badge variant="outline">Unmapped</Badge>
                  )}
                </dd>
              </div>

              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  COD amount
                </dt>
                <dd className="font-medium tabular-nums">
                  {formatBdt(consignment.cod_amount)}
                </dd>
              </div>

              <div className="space-y-0.5">
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Last synced
                </dt>
                <dd className="text-xs text-muted-foreground">
                  {consignment.last_synced_at
                    ? formatDhakaDateTime(consignment.last_synced_at)
                    : "Never"}
                </dd>
              </div>
            </dl>

            <div className="rounded-md border border-border bg-muted/30 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  COD reconciliation
                </span>
                {consignment.reconciled_at ? (
                  <Badge variant="secondary">Reconciled</Badge>
                ) : (
                  <Badge variant="outline">Pending reconciliation</Badge>
                )}
              </div>

              {consignment.reconciled_at ? (
                <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Collected amount
                    </dt>
                    <dd className="font-medium tabular-nums">
                      {consignment.collected_amount != null
                        ? formatBdt(consignment.collected_amount)
                        : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Discrepancy
                    </dt>
                    <dd
                      className={`font-medium tabular-nums ${
                        isNonZeroDecimal(consignment.discrepancy_amount)
                          ? "text-destructive"
                          : "text-emerald-700 dark:text-emerald-400"
                      }`}
                    >
                      {consignment.discrepancy_amount != null
                        ? formatBdt(consignment.discrepancy_amount)
                        : "—"}
                    </dd>
                  </div>
                  {consignment.reconciliation_note ? (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-muted-foreground">Note</dt>
                      <dd className="whitespace-pre-wrap text-xs">
                        {consignment.reconciliation_note}
                      </dd>
                    </div>
                  ) : null}
                  <div className="text-xs text-muted-foreground sm:col-span-2">
                    Reconciled
                    {consignment.reconciled_by_name
                      ? ` by ${consignment.reconciled_by_name}`
                      : ""}{" "}
                    · {formatDhakaDateTime(consignment.reconciled_at)}
                  </div>
                </dl>
              ) : (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Pending reconciliation
                </p>
              )}
            </div>

            {consignment.events && consignment.events.length > 0 ? (
              <div className="space-y-2 border-t border-border pt-3">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Recent courier events
                </h3>
                <ol className="space-y-2">
                  {[...consignment.events]
                    .reverse()
                    .slice(0, 8)
                    .map((event) => (
                    <li
                      key={event.id}
                      className="rounded-md border border-border px-3 py-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant="outline">
                            {EVENT_SOURCE_LABELS[event.source]}
                          </Badge>
                          <span className="font-mono">{event.raw_status}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-medium">
                            {event.mapped_status ?? "Unmapped"}
                          </span>
                        </div>
                        <span className="text-muted-foreground">
                          {formatDhakaDateTime(event.received_at)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
