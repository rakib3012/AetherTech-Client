"use client";

import { ShieldAlert, ShieldCheck } from "lucide-react";

import { Badge } from "@/Components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type {
  AdminOrderDeliveryTrustResponse,
  AdminOrderRiskAssessmentResponse,
} from "@/lib/types/adminOrderTypes";

export function getRiskBandBadgeClass(
  band: string | null | undefined,
  score?: number | null,
): string {
  const normalized = band?.trim().toLowerCase();
  if (normalized === "low") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
  }
  if (normalized === "medium") {
    return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
  }
  if (normalized === "high") {
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }

  if (score != null) {
    if (score <= 30) {
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    }
    if (score <= 65) {
      return "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400";
    }
    return "border-destructive/30 bg-destructive/10 text-destructive";
  }

  return "border-border bg-muted text-muted-foreground";
}

export function formatPercentRatio(value: string | null | undefined): string {
  if (value == null) return "—";
  const trimmed = value.trim();
  if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return "—";
  const cleaned = trimmed
    .replace(/(\.\d*?[1-9])0+$/, "$1")
    .replace(/\.0+$/, "");
  return `${cleaned}%`;
}

function getSegmentBadgeClass(segment: string): string {
  switch (segment.trim().toLowerCase()) {
    case "vip":
      return "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-400";
    case "trusted":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";
    case "new":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-400";
    case "high rto":
      return "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400";
    case "flagged":
      return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-400";
    default:
      return "border-border bg-muted text-foreground";
  }
}

function getExternalStatusNote(status: string | null | undefined): string | null {
  if (!status) return null;
  const normalized = status.trim().toLowerCase();
  if (normalized === "unavailable") {
    return "External courier history provider was unavailable when last checked.";
  }
  if (normalized === "not_checked") {
    return "External courier history has not been checked for this phone yet.";
  }
  return null;
}

interface AdminOrderRiskAndTrustCardsProps {
  riskAssessment: AdminOrderRiskAssessmentResponse | null | undefined;
  deliveryTrust: AdminOrderDeliveryTrustResponse | null | undefined;
}

export function AdminOrderRiskAndTrustCards({
  riskAssessment,
  deliveryTrust,
}: AdminOrderRiskAndTrustCardsProps) {
  const externalStatusNote = getExternalStatusNote(
    deliveryTrust?.external_provider_status,
  );

  return (
    <>
      <Card className="print:hidden">
        <CardHeader className="space-y-1">
          <div className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <CardTitle className="text-lg">
                <h2>Risk Score</h2>
              </CardTitle>
            </div>
            {riskAssessment ? (
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${getRiskBandBadgeClass(riskAssessment.band, riskAssessment.score)}`}
              >
                {riskAssessment.band}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Higher score = higher risk of fake or returned order.
          </p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {!riskAssessment ? (
            <p className="text-sm text-muted-foreground">
              No risk assessment recorded for this order.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-md border border-border bg-muted/30 p-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Score
                  </p>
                  <p className="mt-0.5 text-2xl font-bold tabular-nums">
                    {riskAssessment.score}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    External ratio
                  </p>
                  <p className="mt-0.5 text-sm font-semibold tabular-nums">
                    {formatPercentRatio(riskAssessment.external_ratio)}
                  </p>
                </div>
              </div>

              <p className="text-xs text-muted-foreground">
                Assessed: {formatDhakaDateTime(riskAssessment.created_at)}
              </p>

              <div className="space-y-2 border-t border-border pt-3">
                <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Reasons
                </h3>
                {riskAssessment.reasons.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No risk factors recorded.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {riskAssessment.reasons.map((reason, index) => {
                      const points = reason.points;
                      const formattedPoints =
                        points == null
                          ? null
                          : points > 0
                            ? `+${points}`
                            : String(points);
                      const pointsClass =
                        points == null || points === 0
                          ? "border-border bg-muted text-muted-foreground"
                          : points > 0
                            ? "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-400"
                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400";

                      return (
                        <li
                          key={`${reason.code ?? reason.label}-${index}`}
                          className="flex items-start justify-between gap-2 rounded-md border border-border px-2.5 py-1.5 text-xs"
                        >
                          <span className="leading-relaxed text-foreground">
                            {reason.label}
                          </span>
                          {formattedPoints ? (
                            <span
                              className={`shrink-0 rounded border px-1.5 py-0.5 font-mono font-semibold tabular-nums ${pointsClass}`}
                            >
                              {formattedPoints}
                            </span>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="print:hidden">
        <CardHeader className="space-y-1">
          <div className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <CardTitle className="text-lg">
                <h2>Delivery Trust</h2>
              </CardTitle>
            </div>
            {deliveryTrust?.customer_segment ? (
              <span
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${getSegmentBadgeClass(deliveryTrust.customer_segment)}`}
              >
                {deliveryTrust.customer_segment}
              </span>
            ) : null}
          </div>
          <p className="text-xs text-muted-foreground">
            Higher ratio = more reliable customer delivery history.
          </p>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {!deliveryTrust ? (
            <p className="text-sm text-muted-foreground">
              No delivery trust data available for this order.
            </p>
          ) : (
            <>
              {deliveryTrust.is_blacklisted || deliveryTrust.is_whitelisted ? (
                <div className="flex flex-wrap gap-1.5">
                  {deliveryTrust.is_blacklisted ? (
                    <Badge variant="destructive">Blacklisted</Badge>
                  ) : null}
                  {deliveryTrust.is_whitelisted ? (
                    <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      Whitelisted
                    </span>
                  ) : null}
                </div>
              ) : null}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Own store history
                  </h3>
                  <span className="text-xs font-semibold tabular-nums">
                    Ratio: {formatPercentRatio(deliveryTrust.own_delivery_ratio)}
                  </span>
                </div>
                <dl className="grid grid-cols-5 gap-2 text-center">
                  <div className="rounded-md border border-border bg-muted/30 px-1.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">Total</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">
                      {deliveryTrust.total_orders}
                    </dd>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 px-1.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">Deliv.</dt>
                    <dd className="mt-0.5 font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      {deliveryTrust.delivered_count}
                    </dd>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 px-1.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">Return</dt>
                    <dd className="mt-0.5 font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                      {deliveryTrust.returned_count}
                    </dd>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 px-1.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">Cancel</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">
                      {deliveryTrust.cancelled_count}
                    </dd>
                  </div>
                  <div className="rounded-md border border-border bg-muted/30 px-1.5 py-2">
                    <dt className="text-[11px] text-muted-foreground">Fake</dt>
                    <dd className="mt-0.5 font-semibold text-destructive tabular-nums">
                      {deliveryTrust.fake_count}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    External courier history
                  </h3>
                  <span className="text-xs font-semibold tabular-nums">
                    Ratio: {formatPercentRatio(deliveryTrust.external_ratio)}
                  </span>
                </div>

                {deliveryTrust.external_total_parcels != null ||
                deliveryTrust.external_delivered_parcels != null ||
                deliveryTrust.external_cancelled_parcels != null ? (
                  <dl className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-md border border-border bg-muted/30 px-2 py-2">
                      <dt className="text-[11px] text-muted-foreground">
                        Delivered
                      </dt>
                      <dd className="mt-0.5 font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                        {deliveryTrust.external_delivered_parcels ?? "—"}
                      </dd>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-2 py-2">
                      <dt className="text-[11px] text-muted-foreground">
                        Cancelled
                      </dt>
                      <dd className="mt-0.5 font-semibold text-destructive tabular-nums">
                        {deliveryTrust.external_cancelled_parcels ?? "—"}
                      </dd>
                    </div>
                    <div className="rounded-md border border-border bg-muted/30 px-2 py-2">
                      <dt className="text-[11px] text-muted-foreground">
                        Total parcels
                      </dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">
                        {deliveryTrust.external_total_parcels ?? "—"}
                      </dd>
                    </div>
                  </dl>
                ) : null}

                {externalStatusNote ? (
                  <p className="rounded-md border border-border bg-muted/30 px-2.5 py-2 text-xs text-muted-foreground">
                    {externalStatusNote}
                  </p>
                ) : null}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </>
  );
}
