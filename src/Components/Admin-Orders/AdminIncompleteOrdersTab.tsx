"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  AdminTablePagination,
  AdminTableSummaryBar,
  getTableRange,
} from "@/Components/ui/admin-table-pagination";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Card, CardContent, CardHeader } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import {
  useAdminIncompleteOrders,
  useCleanupIncompleteOrders,
} from "@/lib/hooks/api/incompleteOrders";
import { formatBdt, formatDhakaDateTime } from "@/lib/orders/adminOrderState";
import type { AdminIncompleteOrderItem } from "@/lib/types/incompleteOrderTypes";

interface ParsedCartLine {
  key: string;
  productName: string;
  quantity: number;
  unitPrice: string | null;
}

function parseCartLine(
  raw: Record<string, unknown>,
  index: number,
): ParsedCartLine {
  const productName =
    typeof raw.product_name === "string" && raw.product_name.trim()
      ? raw.product_name.trim()
      : typeof raw.sku === "string" && raw.sku.trim()
        ? raw.sku.trim()
        : `Item #${index + 1}`;

  const quantity =
    typeof raw.quantity === "number" && Number.isFinite(raw.quantity) && raw.quantity > 0
      ? Math.floor(raw.quantity)
      : 1;

  let unitPrice: string | null = null;
  if (typeof raw.unit_price === "string" && raw.unit_price.trim() !== "") {
    unitPrice = raw.unit_price.trim();
  } else if (
    typeof raw.unit_price === "number" &&
    Number.isFinite(raw.unit_price)
  ) {
    unitPrice = String(raw.unit_price);
  }

  return {
    key: `${String(raw.variant_id ?? index)}-${index}`,
    productName,
    quantity,
    unitPrice,
  };
}

export function AdminIncompleteOrdersTab({
  permissions,
  onConvertToOrder,
}: {
  permissions: string[];
  onConvertToOrder?: (item: AdminIncompleteOrderItem) => void;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const canCleanup = permissions.includes("settings:manage");
  const canCreateCustom =
    permissions.includes("order:create_custom") && Boolean(onConvertToOrder);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const query = useAdminIncompleteOrders({
    search: debouncedSearch || undefined,
    page,
    page_size: pageSize,
  });
  const cleanup = useCleanupIncompleteOrders();

  const handleCleanup = async () => {
    try {
      const result = await cleanup.mutateAsync();
      toast.success(
        result.deleted_count === 0
          ? `No expired incomplete checkouts older than ${result.retention_days} days.`
          : `Purged ${result.deleted_count} expired incomplete checkout${result.deleted_count === 1 ? "" : "s"} (older than ${result.retention_days} days).`,
      );
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.detail
          : "Could not purge expired incomplete checkouts.",
      );
    }
  };

  if (query.isPending) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-9 w-72" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Card role="alert" className="border-destructive/30">
        <CardContent className="space-y-3 pt-6">
          <p className="text-sm font-medium text-destructive">
            Incomplete checkouts could not be loaded. Please try again.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => void query.refetch()}
          >
            Try again
          </Button>
        </CardContent>
      </Card>
    );
  }

  const data = query.data;
  const range = getTableRange(data.total, data.page, data.page_size);

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-80">
          <Label htmlFor="incomplete-orders-search">
            Search incomplete checkouts
          </Label>
          <Input
            id="incomplete-orders-search"
            className="mt-1"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Phone, customer name, district or thana"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {debouncedSearch ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
            >
              Clear search
            </Button>
          ) : null}
          {canCleanup ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={cleanup.isPending}
              onClick={() => void handleCleanup()}
            >
              {cleanup.isPending ? "Clearing..." : "Clear expired drafts"}
            </Button>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        <AdminTableSummaryBar
          total={data.total}
          page={data.page}
          pageSize={pageSize}
          itemLabel="incomplete checkouts"
          onPageSizeChange={(nextSize) => {
            setPageSize(nextSize);
            setPage(1);
          }}
        />

        {data.items.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            {debouncedSearch
              ? "No incomplete checkouts match your search."
              : "No unfinished checkouts waiting for follow-up."}
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Phone & Customer
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      District / Thana / Address
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Cart items
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Last seen
                    </th>
                    <th scope="col" className="px-3 py-3 font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((item) => {
                    const location = [item.district, item.thana]
                      .filter(Boolean)
                      .join(" · ");
                    const cartLines = (item.cart ?? []).map((entry, idx) =>
                      parseCartLine(entry, idx),
                    );

                    return (
                      <tr key={item.id} className="align-top">
                        <td className="px-3 py-4">
                          <p className="font-mono font-medium">{item.phone}</p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {item.name?.trim() || "Unnamed visitor"}
                          </p>
                        </td>
                        <td className="max-w-xs px-3 py-4">
                          {location ? (
                            <p className="font-medium">{location}</p>
                          ) : (
                            <p className="text-xs text-muted-foreground">—</p>
                          )}
                          {item.address?.trim() ? (
                            <p className="mt-0.5 break-words text-xs text-muted-foreground">
                              {item.address.trim()}
                            </p>
                          ) : null}
                        </td>
                        <td className="max-w-sm px-3 py-4">
                          {cartLines.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              No items captured
                            </span>
                          ) : (
                            <ul className="space-y-1 text-xs">
                              {cartLines.map((line) => (
                                <li
                                  key={line.key}
                                  className="flex flex-wrap items-baseline justify-between gap-2"
                                >
                                  <span className="font-medium text-foreground">
                                    {line.productName} × {line.quantity}
                                  </span>
                                  {line.unitPrice ? (
                                    <span className="tabular-nums text-muted-foreground">
                                      {formatBdt(line.unitPrice)}
                                    </span>
                                  ) : null}
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-xs text-muted-foreground">
                          {formatDhakaDateTime(item.last_seen_at)}
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex flex-wrap gap-2">
                            {canCreateCustom ? (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => onConvertToOrder?.(item)}
                              >
                                Convert to Order
                              </Button>
                            ) : null}
                            <a
                              href={`tel:${item.phone}`}
                              className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              Call
                            </a>
                            <a
                              href={`https://wa.me/88${item.phone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              WhatsApp
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <AdminTablePagination
              page={range.safePage}
              totalPages={range.totalPages}
              onPageChange={setPage}
              ariaLabel="Incomplete checkouts pagination"
            />
          </>
        )}
      </CardContent>
    </Card>
  );
}
