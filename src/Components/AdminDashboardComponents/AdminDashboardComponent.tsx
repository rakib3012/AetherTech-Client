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
import { en } from "@/lib/i18n/en";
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
              {en.adminDashboard.title}
            </h1>
            <Badge variant="secondary">{admin.role}</Badge>
            {isLimitedView ? (
              <Badge variant="outline">
                {en.adminDashboard.operatorViewBadge}
              </Badge>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            {admin.name} · {en.adminDashboard.subtitle}
          </p>
        </div>

        {!isLimitedView ? (
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label={en.adminDashboard.dateRangeLabel}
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
                {en.adminDashboard.ranges[option]}
              </Button>
            ))}
          </div>
        ) : null}
      </div>

      {!isLimitedView && range === "custom" ? (
        <Card>
          <CardContent className="flex flex-wrap items-end gap-4 pt-6">
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-start-date">
                {en.adminDashboard.startDateLabel}
              </Label>
              <Input
                id="dashboard-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dashboard-end-date">
                {en.adminDashboard.endDateLabel}
              </Label>
              <Input
                id="dashboard-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
              />
            </div>
            {isCustomIncomplete ? (
              <p className="text-sm text-muted-foreground">
                {en.adminDashboard.customDateHint}
              </p>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {dashboardQuery.isError ? (
        <Card role="alert">
          <CardHeader>
            <CardTitle>{en.common.somethingWentWrong}</CardTitle>
            <CardDescription>
              {dashboardQuery.error instanceof ApiError &&
              dashboardQuery.error.detail
                ? dashboardQuery.error.detail
                : en.adminDashboard.loadError}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              onClick={() => {
                void dashboardQuery.refetch();
              }}
            >
              {en.common.retry}
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {data && data.cash !== null ? (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-foreground">
            {en.adminDashboard.cashHeading}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  {en.adminDashboard.cashCards.revenue}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.revenue)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {en.adminDashboard.cashCards.revenueHint}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  {en.adminDashboard.cashCards.courierCash}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.courier_cash)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {en.adminDashboard.cashCards.courierCashHint}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  {en.adminDashboard.cashCards.advance}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.advance)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {en.adminDashboard.cashCards.advanceHint}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  {en.adminDashboard.cashCards.realized}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.realized)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {en.adminDashboard.cashCards.realizedHint}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>
                  {en.adminDashboard.cashCards.lost}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {formatBdt(data.cash.lost)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {en.adminDashboard.cashCards.lostHint}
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
              {en.adminDashboard.ordersHeading}
            </h2>
            <Link
              href="/admin/orders"
              className="text-sm font-medium text-primary hover:underline"
            >
              {en.adminDashboard.viewOrders}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            <Link
              href="/admin/orders"
              className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full transition-colors hover:border-primary/50">
                <CardHeader className="pb-2">
                  <CardDescription>
                    {en.adminDashboard.totalOrders}
                  </CardDescription>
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
                    <CardDescription>
                      {en.adminOrders.statusLabels[status]}
                    </CardDescription>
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
