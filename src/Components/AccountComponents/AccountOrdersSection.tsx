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
import { formatBdt, formatDhakaDateTime } from "@/lib/orders/adminOrderState";

const PAGE_SIZE = 10;

const ORDER_STATUS_LABELS: Record<string, string> = {
  Pending: "Pending",
  Confirmed: "Confirmed",
  Hold: "Hold",
  "Sent to courier": "Sent to courier",
  Shipped: "Shipped",
  Delivered: "Delivered",
  Returned: "Returned",
  Cancelled: "Cancelled",
  Fake: "Cancelled",
};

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
        <CardTitle>My orders</CardTitle>
        <CardDescription>
          Orders placed while signed in to this account.
        </CardDescription>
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
            <p>Could not load your orders. Please try again.</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
            >
              Try again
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
              <p className="font-medium text-foreground">No orders yet</p>
              <p className="text-sm text-muted-foreground">
                Orders you place while signed in will appear here.
              </p>
            </div>
            <Link href="/shop" className={buttonVariants({ size: "sm" })}>
              Browse the shop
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
                  ORDER_STATUS_LABELS[order.status] ?? order.status;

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
                          {order.item_count === 1
                            ? "1 item"
                            : `${order.item_count} items`}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="text-base font-semibold text-foreground">
                          {formatBdt(order.total)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
                          View details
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
                  {data.total === 1 ? "1 order" : `${data.total} orders`} · Page{" "}
                  {page} of {totalPages}
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={page <= 1 || isPlaceholderData}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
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
                    Next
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
