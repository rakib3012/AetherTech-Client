"use client";

import Link from "next/link";
import { useState } from "react";

import { getRiskBandBadgeClass } from "@/Components/Admin-Orders/AdminOrderRiskAndTrustCards";
import { AdminDashboardSkeleton } from "@/Components/AdminDashboardComponents/AdminDashboardSkeleton";
import { Badge } from "@/Components/ui/badge";
import { Button } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useGetAdminDashboard } from "@/lib/hooks/api/dashboard/getDashboard";
import { formatBdt, ORDER_STATUSES } from "@/lib/orders/adminOrderState";
import type { AdminUser } from "@/lib/types/adminAuthTypes";
import type { DashboardRange } from "@/lib/types/dashboardTypes";

interface AdminDashboardComponentProps {
  admin: AdminUser;
}

const DATE_RANGES: readonly DashboardRange[] = [
  "all",
  "today",
  "yesterday",
  "7d",
  "month",
  "custom",
];

const DATE_RANGE_LABELS: Record<DashboardRange, string> = {
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  "7d": "7 days",
  month: "This month",
  custom: "Custom",
};

function formatAdminRole(role: string): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "operator":
      return "Operator";
    default:
      return role
        .split("_")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
  }
}

export function AdminDashboardComponent({
  admin,
}: AdminDashboardComponentProps) {
  const [range, setRange] = useState<DashboardRange>("today");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const isCustomIncomplete =
    range === "custom" && (!startDate.trim() || !endDate.trim());

  const dashboardQuery = useGetAdminDashboard(
    range === "custom"
      ? { range: "custom", start_date: startDate, end_date: endDate }
      : { range },
    { enabled: !isCustomIncomplete },
  );

  const data = dashboardQuery.data;
  const isLimitedView = data?.is_limited_view ?? admin.role === "operator";

  if (dashboardQuery.isLoading && !data) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Admin Overview
            </h1>
            <Badge variant="secondary">{formatAdminRole(admin.role)}</Badge>
            {isLimitedView ? (
              <Badge variant="outline">
                Today&apos;s summary (Operator view)
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {admin.name} ·{" "}
            {isLimitedView
              ? "Today's order counts by status and action queue."
              : "Order counts by status and cash flow summary."}
          </p>
        </div>

        {!isLimitedView ? (
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Date range"
          >
            {DATE_RANGES.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={range === option ? "default" : "outline"}
                aria-pressed={range === option}
                onClick={() => setRange(option)}
              >
                {DATE_RANGE_LABELS[option]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      {!isLimitedView && range === "custom" ? (
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4 pt-6">
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-start-date">Start date</Label>
              <Input
                id="dashboard-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-end-date">End date</Label>
              <Input
                id="dashboard-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>
            {isCustomIncomplete ? (
              <p className="text-sm text-muted-foreground">
                Select both start and end dates to load custom metrics.
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {dashboardQuery.isError ? (
        <Card role="alert">
          <CardHeader>
            <CardTitle>Something went wrong</CardTitle>
            <CardDescription>
              {dashboardQuery.error instanceof ApiError &&
              dashboardQuery.error.detail
                ? dashboardQuery.error.detail
                : "Could not load dashboard metrics. Please try again."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              onClick={() => {
                void dashboardQuery.refetch();
              }}
            >
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {data && data.cash !== null ? (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">Cash flow</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.revenue)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  All orders excluding Cancelled &amp; Fake
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Courier cash</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.courier_cash)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Sent to courier &amp; Shipped
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Advance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.advance)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Not enabled yet
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Collected Cash</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.realized)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Cash collected from delivered orders
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Lost</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.lost)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Returned, Cancelled &amp; Fake orders
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {data ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Action queue &amp; risk alerts
            </h2>
            {!isLimitedView ? (
              <Link
                href="/admin/risk"
                className="text-sm font-medium text-primary hover:underline"
              >
                Open risk center
              </Link>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href={isLimitedView ? "/admin/orders?status=Pending" : "/admin/risk"}
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                className={`h-full transition-colors hover:border-primary/50 ${
                  data.risk_alerts.high_risk_pending_count > 0
                    ? "border-destructive/40 bg-destructive/5"
                    : ""
                }`}
              >
                <CardHeader className="pb-2">
                  <CardDescription>High risk pending</CardDescription>
                </CardHeader>
                <CardContent>
                  <p
                    className={`text-2xl font-bold tracking-tight tabular-nums ${
                      data.risk_alerts.high_risk_pending_count > 0
                        ? "text-destructive"
                        : "text-foreground"
                    }`}
                  >
                    {data.risk_alerts.high_risk_pending_count}
                  </p>
                </CardContent>
              </Card>
            </Link>

            <Link
              href="/admin/orders?status=Pending"
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card
                className={`h-full transition-colors hover:border-primary/50 ${
                  data.risk_alerts.duplicate_pending_count > 0
                    ? "border-amber-500/40 bg-amber-500/5"
                    : ""
                }`}
              >
                <CardHeader className="pb-2">
                  <CardDescription>Duplicate pending</CardDescription>
                </CardHeader>
                <CardContent>
                  <p
                    className={`text-2xl font-bold tracking-tight tabular-nums ${
                      data.risk_alerts.duplicate_pending_count > 0
                        ? "text-amber-700 dark:text-amber-400"
                        : "text-foreground"
                    }`}
                  >
                    {data.risk_alerts.duplicate_pending_count}
                  </p>
                </CardContent>
              </Card>
            </Link>

            {isLimitedView ? (
              <Card
                className={`h-full ${
                  data.risk_alerts.fake_blacklist_suggestions_count > 0
                    ? "border-destructive/40 bg-destructive/5"
                    : ""
                }`}
              >
                <CardHeader className="pb-2">
                  <CardDescription>Fake blacklist suggestions</CardDescription>
                </CardHeader>
                <CardContent>
                  <p
                    className={`text-2xl font-bold tracking-tight tabular-nums ${
                      data.risk_alerts.fake_blacklist_suggestions_count > 0
                        ? "text-destructive"
                        : "text-foreground"
                    }`}
                  >
                    {data.risk_alerts.fake_blacklist_suggestions_count}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <Link
                href="/admin/risk"
                className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card
                  className={`h-full transition-colors hover:border-primary/50 ${
                    data.risk_alerts.fake_blacklist_suggestions_count > 0
                      ? "border-destructive/40 bg-destructive/5"
                      : ""
                  }`}
                >
                  <CardHeader className="pb-2">
                    <CardDescription>Fake blacklist suggestions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p
                      className={`text-2xl font-bold tracking-tight tabular-nums ${
                        data.risk_alerts.fake_blacklist_suggestions_count > 0
                          ? "text-destructive"
                          : "text-foreground"
                      }`}
                    >
                      {data.risk_alerts.fake_blacklist_suggestions_count}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="text-base">
                    Pending over 12 hours
                  </CardTitle>
                  <CardDescription>
                    Pending orders waiting longer than 12 hours
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    data.action_queue.pending_over_12h_count > 0
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {data.action_queue.pending_over_12h_count}
                </Badge>
              </CardHeader>
              <CardContent>
                {data.action_queue.pending_over_12h_orders.length === 0 ? (
                  <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    All pending orders are within the 12-hour window.
                  </p>
                ) : (
                  <>
                    <ul className="divide-y divide-border">
                      {data.action_queue.pending_over_12h_orders.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <Link
                                href={`/admin/orders/${item.id}`}
                                className="font-mono text-sm font-semibold text-primary hover:underline"
                              >
                                {item.order_number}
                              </Link>
                              <Badge variant="outline" className="tabular-nums">
                                {item.age_hours}h
                              </Badge>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                              {item.name} · {item.phone}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium tabular-nums">
                              {formatBdt(item.total)}
                            </span>
                            {item.risk_score != null ? (
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${getRiskBandBadgeClass(item.risk_band, item.risk_score)}`}
                              >
                                Risk {item.risk_score}%
                              </span>
                            ) : null}
                          </div>
                        </li>
                      ))}
                    </ul>
                    {data.action_queue.pending_over_12h_count >
                    data.action_queue.pending_over_12h_orders.length ? (
                      <p className="mt-3 border-t border-border pt-2.5 text-xs text-muted-foreground">
                        Showing{" "}
                        {data.action_queue.pending_over_12h_orders.length} of{" "}
                        {data.action_queue.pending_over_12h_count} —{" "}
                        <Link
                          href="/admin/orders?status=Pending"
                          className="font-medium text-primary hover:underline"
                        >
                          View all pending
                        </Link>
                      </p>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <CardTitle className="text-base">
                    High-value orders (৳10,000+)
                  </CardTitle>
                  <CardDescription>
                    Pending or held orders needing review or admin approval
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    data.action_queue.high_value_pending_count > 0
                      ? "default"
                      : "secondary"
                  }
                >
                  {data.action_queue.high_value_pending_count}
                </Badge>
              </CardHeader>
              <CardContent>
                {data.action_queue.high_value_pending_orders.length === 0 ? (
                  <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                    No pending high-value orders right now.
                  </p>
                ) : (
                  <>
                    <ul className="divide-y divide-border">
                      {data.action_queue.high_value_pending_orders.map(
                        (item) => (
                          <li
                            key={item.id}
                            className="flex flex-wrap items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Link
                                  href={`/admin/orders/${item.id}`}
                                  className="font-mono text-sm font-semibold text-primary hover:underline"
                                >
                                  {item.order_number}
                                </Link>
                                <Badge
                                  variant={
                                    item.requires_admin_approval
                                      ? "destructive"
                                      : "outline"
                                  }
                                >
                                  {item.requires_admin_approval
                                    ? "Admin approval"
                                    : "৳10k+ review"}
                                </Badge>
                                <Badge variant="secondary">{item.status}</Badge>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                {item.name} · {item.phone}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium tabular-nums">
                                {formatBdt(item.total)}
                              </span>
                              {item.risk_score != null ? (
                                <span
                                  className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${getRiskBandBadgeClass(item.risk_band, item.risk_score)}`}
                                >
                                  Risk {item.risk_score}%
                                </span>
                              ) : null}
                            </div>
                          </li>
                        ),
                      )}
                    </ul>
                    {data.action_queue.high_value_pending_count >
                    data.action_queue.high_value_pending_orders.length ? (
                      <p className="mt-3 border-t border-border pt-2.5 text-xs text-muted-foreground">
                        Showing{" "}
                        {data.action_queue.high_value_pending_orders.length} of{" "}
                        {data.action_queue.high_value_pending_count} —{" "}
                        <Link
                          href="/admin/orders?status=Pending"
                          className="font-medium text-primary hover:underline"
                        >
                          View all pending
                        </Link>
                      </p>
                    ) : null}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {data ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-foreground">
              Orders by status
            </h2>
            <Link
              href="/admin/orders"
              className="text-sm font-medium text-primary hover:underline"
            >
              View orders
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <Link
              href="/admin/orders"
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardHeader className="pb-2">
                  <CardDescription>Total orders</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold tracking-tight text-foreground">
                    {data.total_orders}
                  </p>
                </CardContent>
              </Card>
            </Link>

            {ORDER_STATUSES.map((status) => (
              <Link
                key={status}
                href={`/admin/orders?status=${encodeURIComponent(status)}`}
                className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Card className="h-full transition-colors hover:border-primary/50">
                  <CardHeader className="pb-2">
                    <CardDescription>{status}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold tracking-tight text-foreground">
                      {data.counts_by_status[status] ?? 0}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
