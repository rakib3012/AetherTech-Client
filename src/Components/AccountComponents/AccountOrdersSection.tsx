"use client";

import { ChevronRight, Package } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Skeleton } from "@/Components/ui/skeleton";
import { useGetMyOrders } from "@/lib/hooks/api/account/getMyOrders";
import { en } from "@/lib/i18n/en";
import { formatBdt, formatDhakaDateTime } from "@/lib/orders/adminOrderState";

const PAGE_SIZE = 10;

function getOrderStatusVariant(
  status: string,
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "Delivered":
      return "default";
    case "Cancelled":
    case "Returned":
    case "Fake":
      return "destructive";
    case "Confirmed":
    case "Sent to courier":
    case "Shipped":
      return "secondary";
    default:
      return "outline";
  }
}

export function AccountOrdersSection() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    useGetMyOrders({
      page,
      page_size: PAGE_SIZE,
    });

  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{en.account.orders.heading}</CardTitle>
        <CardDescription>{en.account.orders.description}</CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <p>{en.account.orders.loadError}</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              {en.common.retry}
            </Button>
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border px-4 py-10 text-center">
            <Package
              size={28}
              className="text-muted-foreground"
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <p className="font-medium text-foreground">
                {en.account.orders.emptyTitle}
              </p>
              <p className="text-sm text-muted-foreground">
                {en.account.orders.emptyDescription}
              </p>
            </div>
            <Link href="/shop" className={buttonVariants({ size: "sm" })}>
              {en.account.orders.browseShopCta}
            </Link>
          </div>
        ) : (
          <>
            <ul
              className={
                isPlaceholderData
                  ? "flex flex-col gap-3 opacity-70 transition-opacity"
                  : "flex flex-col gap-3"
              }
            >
              {data.items.map((order) => {
                const statusLabel =
                  en.account.orders.statusLabels[order.status] ?? order.status;

                return (
                  <li key={order.id}>
                    <Link
                      href={`/account/orders/${encodeURIComponent(order.order_number)}`}
                      className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40 hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {order.order_number}
                          </span>
                          <Badge variant={getOrderStatusVariant(order.status)}>
                            {statusLabel}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {formatDhakaDateTime(order.created_at)} ·{" "}
                          {en.account.orders.itemCount(order.item_count)}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="text-base font-semibold text-foreground">
                          {formatBdt(order.total)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                          {en.account.orders.viewDetails}
                          <ChevronRight size={16} aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>

            {totalPages > 1 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
                <span className="text-muted-foreground">
                  {en.account.orders.totalOrders(data.total)} ·{" "}
                  {en.account.orders.pageOf(page, totalPages)}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || isPlaceholderData}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    {en.account.orders.previous}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages || isPlaceholderData}
                    onClick={() =>
                      setPage((current) => Math.min(totalPages, current + 1))
                    }
                  >
                    {en.account.orders.next}
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </CardContent>
    </Card>
  );
}
