"use client";

import Link from "next/link";
import { useState } from "react";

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
            <Badge variant="secondary">{admin.role}</Badge>
            {isLimitedView ? (
              <Badge variant="outline">
                Today&apos;s summary (Operator view)
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {admin.name} · Order counts by status and cash flow summary.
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
                  Not used in COD v1
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Realized</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.realized)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Collected from delivered orders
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
