"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AdminIncompleteOrdersTab } from "@/Components/Admin-Orders/AdminIncompleteOrdersTab";
import { AdminOrderCustomForm } from "@/Components/Admin-Orders/AdminOrderCustomForm";
import {
  AdminOrderDuplicateActionModal,
  type DuplicateActionTarget,
} from "@/Components/Admin-Orders/AdminOrderDuplicateActionModal";
import {
  formatPercentRatio,
  getRiskBandBadgeClass,
} from "@/Components/Admin-Orders/AdminOrderRiskAndTrustCards";
import { AdminOrdersSkeleton } from "@/Components/Admin-Orders/AdminOrdersSkeleton";
import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Card, CardContent, CardHeader } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  getPaginationRange,
} from "@/Components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import {
  useAdminOrders,
  useAdminOrdersCsvExport,
  useUpdateAdminOrderStatus,
} from "@/lib/hooks/api/adminOrders";
import {
  canTakeDuplicateQuickAction,
  formatBdt,
  formatDhakaDateTime,
  getAllowedTransitions,
  ORDER_STATUSES,
} from "@/lib/orders/adminOrderState";
import type {
  AdminOrderExportParams,
  AdminOrderListParams,
  AdminOrderStatus,
} from "@/lib/types/adminOrderTypes";

type StatusTab = AdminOrderStatus | "all" | "incomplete";

interface AdminOrdersComponentProps {
  permissions: string[];
  initialStatus?: StatusTab;
}

const STATUS_LABELS: Record<AdminOrderStatus, string> = {
  Pending: "Pending",
  Confirmed: "Confirmed",
  Hold: "Hold",
  "Sent to courier": "Sent to courier",
  Shipped: "Shipped",
  Delivered: "Delivered",
  Returned: "Returned",
  Cancelled: "Cancelled",
  Fake: "Fake",
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const PAGE_SIZE_ITEMS: Record<string, string> = {
  "10": "10",
  "20": "20",
  "50": "50",
  "100": "100",
};

export function AdminOrdersComponent({
  permissions,
  initialStatus,
}: AdminOrdersComponentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeStatus, setActiveStatus] = useState<StatusTab>(
    initialStatus ?? "all",
  );
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [productIdInput, setProductIdInput] = useState("");
  const [appliedProductId, setAppliedProductId] = useState<number | undefined>(
    undefined,
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [duplicateAction, setDuplicateAction] =
    useState<DuplicateActionTarget | null>(null);

  const canView = permissions.includes("order:view");
  const canExport = permissions.includes("order:export");
  const canCreateCustom = permissions.includes("order:create_custom");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
      setSelectedIds(new Set());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const isIncompleteTab = activeStatus === "incomplete";

  const listParams: AdminOrderListParams = {
    status:
      activeStatus === "all" || activeStatus === "incomplete"
        ? undefined
        : activeStatus,
    search: debouncedSearch || undefined,
    product_id: appliedProductId,
    page,
    page_size: pageSize,
  };

  const orders = useAdminOrders(listParams, {
    enabled: canView && !isIncompleteTab,
  });
  const updateStatus = useUpdateAdminOrderStatus();
  const exportCsv = useAdminOrdersCsvExport();

  if (!canView) {
    return (
      <section
        role="alert"
        className="rounded-lg border border-border bg-card p-6"
      >
        <h1 className="text-xl font-semibold">Orders</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view orders.
        </p>
      </section>
    );
  }

  if (!isIncompleteTab && orders.isPending) {
    return <AdminOrdersSkeleton />;
  }

  if (!isIncompleteTab && (orders.isError || !orders.data)) {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-lg border border-destructive/30 p-6"
      >
        <h1 className="text-xl font-semibold">
          Orders could not be loaded. Please try again.
        </h1>
        <p className="text-sm text-muted-foreground">Please try again.</p>
        <Button
          variant="outline"
          onClick={() =>
            void queryClient.invalidateQueries({ queryKey: ["admin-orders"] })
          }
        >
          Try again
        </Button>
      </section>
    );
  }

  const data = orders.data ?? {
    items: [],
    total: 0,
    page: 1,
    page_size: pageSize,
  };
  const totalPages = Math.max(1, Math.ceil(data.total / data.page_size));
  const rangeStart =
    data.total === 0 ? 0 : (data.page - 1) * data.page_size + 1;
  const rangeEnd = Math.min(data.page * data.page_size, data.total);
  const paginationRange = getPaginationRange(data.page, totalPages);
  const allPageSelected =
    data.items.length > 0 &&
    data.items.every((item) => selectedIds.has(item.id));

  const clearSelectionAndResetPage = () => {
    setSelectedIds(new Set());
    setPage(1);
  };

  const handleApplyProductFilter = () => {
    const parsed = Number(productIdInput.trim());
    if (productIdInput.trim() && Number.isInteger(parsed) && parsed >= 1) {
      setAppliedProductId(parsed);
    } else {
      setAppliedProductId(undefined);
    }
    clearSelectionAndResetPage();
    setActionError(null);
  };

  const filterList = {
    status:
      activeStatus === "all" || activeStatus === "incomplete"
        ? undefined
        : activeStatus,
    search: debouncedSearch || undefined,
    product_id: appliedProductId,
  };

  const triggerDownload = (csv: string) => {
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "orders-export.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExport = async () => {
    setActionError(null);
    const selected = Array.from(selectedIds);
    const params: AdminOrderExportParams = {
      ...filterList,
      ids: selected.length > 0 ? selected : undefined,
    };
    try {
      triggerDownload(await exportCsv.mutateAsync(params));
    } catch (error) {
      setActionError(
        error instanceof ApiError ? error.detail : "Could not export orders.",
      );
    }
  };

  const handleInlineStatusChange = async (
    orderId: number,
    target: AdminOrderStatus,
  ) => {
    if (!target) return;
    setActionError(null);
    setStatusNotice(null);
    setUpdatingOrderId(orderId);
    try {
      const updated = await updateStatus.mutateAsync({
        orderId,
        payload: { status: target },
      });
      if (target === "Confirmed" && updated.status === "Hold") {
        const note = updated.timeline[updated.timeline.length - 1]?.note;
        setStatusNotice(
          note
            ? `Stock was not available, so the order stayed in Hold. ${note}`
            : "Stock was not available, so the order stayed in Hold.",
        );
      }
    } catch (error) {
      setActionError(
        error instanceof ApiError
          ? error.detail
          : "Could not change the order status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const toggleSelected = (orderId: number) => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(orderId)) {
        next.delete(orderId);
      } else {
        next.add(orderId);
      }
      return next;
    });
  };

  const toggleSelectAllPage = () => {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (allPageSelected) {
        for (const item of data.items) next.delete(item.id);
      } else {
        for (const item of data.items) next.add(item.id);
      }
      return next;
    });
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Orders
          </h1>
          <p className="text-sm text-muted-foreground">
            View, confirm, hold, cancel, export and print orders by store rules.
          </p>
        </div>
        {!isIncompleteTab ? (
          <div className="flex flex-wrap gap-2">
            {canCreateCustom ? (
              <Button
                variant={showCustomForm ? "secondary" : "default"}
                onClick={() => setShowCustomForm((current) => !current)}
              >
                {showCustomForm ? "Close" : "Custom order"}
              </Button>
            ) : null}
            {canExport ? (
              <Button
                variant="outline"
                disabled={exportCsv.isPending}
                onClick={() => void handleExport()}
              >
                {exportCsv.isPending
                  ? "Preparing CSV..."
                  : selectedIds.size > 0
                    ? `Export selected (${selectedIds.size})`
                    : "Export CSV"}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {!isIncompleteTab && showCustomForm && canCreateCustom ? (
        <AdminOrderCustomForm
          onCancel={() => setShowCustomForm(false)}
          onCreated={(orderId) => {
            router.push(`/admin/orders/${orderId}`);
          }}
        />
      ) : null}

      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Order status"
      >
        {(["all", ...ORDER_STATUSES, "incomplete"] as const).map((status) => {
          const isActive = activeStatus === status;
          const label =
            status === "all"
              ? "All"
              : status === "incomplete"
                ? "Incomplete"
                : STATUS_LABELS[status];
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                setActiveStatus(status);
                clearSelectionAndResetPage();
                setActionError(null);
                setStatusNotice(null);
              }}
              className={`shrink-0 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {isIncompleteTab ? (
        <AdminIncompleteOrdersTab permissions={permissions} />
      ) : (
        <>

      {actionError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {actionError}
        </p>
      ) : null}
      {statusNotice ? (
        <p
          role="status"
          className="rounded-md border border-border bg-muted/50 p-3 text-sm"
        >
          {statusNotice}
        </p>
      ) : null}

      <Card>
        <CardHeader className="gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-72">
              <Label htmlFor="orders-search">Search orders</Label>
              <Input
                id="orders-search"
                className="mt-1"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Order number, name or phone"
              />
            </div>
            <div className="w-full sm:w-44">
              <Label htmlFor="orders-product-filter">Product filter</Label>
              <div className="mt-1 flex gap-2">
                <Input
                  id="orders-product-filter"
                  type="number"
                  min={1}
                  value={productIdInput}
                  onChange={(event) =>
                    setProductIdInput(event.currentTarget.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleApplyProductFilter();
                    }
                  }}
                  placeholder="Product ID"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApplyProductFilter}
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.size > 0 ? (
              <span className="text-sm text-muted-foreground">
                {selectedIds.size} selected
              </span>
            ) : null}
            {appliedProductId !== undefined || debouncedSearch ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setProductIdInput("");
                  setAppliedProductId(undefined);
                  clearSelectionAndResetPage();
                }}
              >
                Clear filters
              </Button>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {data.total === 0
                ? "0 orders"
                : `Showing ${rangeStart}–${rangeEnd} of ${data.total} orders`}
            </p>
            <div className="flex items-center gap-2">
              <Label
                htmlFor="orders-page-size"
                className="text-sm font-normal text-muted-foreground"
              >
                Rows per page
              </Label>
              <Select
                value={String(pageSize)}
                items={PAGE_SIZE_ITEMS}
                onValueChange={(value) => {
                  if (!value) return;
                  const nextSize = Number(value);
                  if (Number.isInteger(nextSize) && nextSize > 0) {
                    setPageSize(nextSize);
                    setPage(1);
                    setSelectedIds(new Set());
                  }
                }}
              >
                <SelectTrigger
                  id="orders-page-size"
                  aria-label="Rows per page"
                  className="h-8 w-20 px-2.5 text-sm"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="end">
                  {PAGE_SIZE_OPTIONS.map((option) => (
                    <SelectItem key={option} value={String(option)}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {data.items.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No orders match the current filters.
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1080px] text-left text-sm">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th scope="col" className="w-10 px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label="Select all orders on this page"
                          checked={allPageSelected}
                          onChange={toggleSelectAllPage}
                          className="size-4 rounded border-input"
                        />
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Order
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Customer
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        District / Thana
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Items
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Total
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Risk Score
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Status
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.items.map((item) => {
                      const transitions = getAllowedTransitions(
                        item.status,
                        item.total,
                        permissions,
                      );
                      const isUpdating = updatingOrderId === item.id;
                      return (
                        <tr key={item.id} className="align-top">
                          <td className="px-3 py-4">
                            <input
                              type="checkbox"
                              aria-label={`Select order ${item.order_number}`}
                              checked={selectedIds.has(item.id)}
                              onChange={() => toggleSelected(item.id)}
                              className="size-4 rounded border-input"
                            />
                          </td>
                          <td className="px-3 py-4">
                            <Link
                              href={`/admin/orders/${item.id}`}
                              className="font-mono text-sm font-semibold text-primary hover:underline"
                            >
                              {item.order_number}
                            </Link>
                            {item.duplicate_of_id != null &&
                            item.duplicate_of_order_number ? (
                              <div className="mt-1">
                                <Link
                                  href={`/admin/orders/${item.duplicate_of_id}`}
                                  className="inline-flex items-center rounded-md border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
                                >
                                  Duplicate of #{item.duplicate_of_order_number}
                                </Link>
                              </div>
                            ) : null}
                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDhakaDateTime(item.created_at)}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <p className="font-medium">{item.name}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {item.phone}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <p>{item.district}</p>
                            <p className="text-xs text-muted-foreground">
                              {item.thana}
                            </p>
                          </td>
                          <td className="px-3 py-4">{item.item_count}</td>
                          <td className="px-3 py-4 font-medium">
                            {formatBdt(item.total)}
                          </td>
                          <td className="px-3 py-4">
                            {item.risk_score != null ? (
                              (() => {
                                const reasons = item.risk_reasons ?? [];
                                const badgeClass = getRiskBandBadgeClass(
                                  item.risk_band,
                                  item.risk_score,
                                );
                                if (reasons.length === 0) {
                                  return (
                                    <span
                                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeClass}`}
                                    >
                                      {item.risk_score}%
                                    </span>
                                  );
                                }
                                return (
                                  <div
                                    tabIndex={0}
                                    title={reasons.join(" • ")}
                                    aria-label={`Risk score ${item.risk_score}%${item.risk_band ? ` (${item.risk_band})` : ""}: ${reasons.join("; ")}`}
                                    className="group relative inline-block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                  >
                                    <span
                                      className={`inline-flex cursor-help items-center rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${badgeClass}`}
                                    >
                                      {item.risk_score}%
                                    </span>
                                    <div
                                      role="tooltip"
                                      className="pointer-events-none absolute left-0 top-full z-20 mt-1.5 hidden w-64 rounded-md border border-border bg-popover p-2.5 text-xs text-popover-foreground shadow-md group-hover:block group-focus-within:block"
                                    >
                                      <p className="font-semibold text-foreground">
                                        {item.risk_band
                                          ? `${item.risk_band} risk (${item.risk_score}%)`
                                          : `Risk reasons (${item.risk_score}%)`}
                                      </p>
                                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground">
                                        {reasons.map((reason, index) => (
                                          <li key={`${item.id}-reason-${index}`}>
                                            {reason}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                );
                              })()
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                            <p className="mt-1 text-xs text-muted-foreground tabular-nums">
                              Ratio: {formatPercentRatio(item.external_ratio)}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <AdminOrderStatusBadge status={item.status} />
                              {item.cancel_requested &&
                              item.status !== "Cancelled" &&
                              item.status !== "Fake" ? (
                                <Badge variant="destructive">
                                  Cancel requested
                                </Badge>
                              ) : null}
                            </div>
                            {transitions.length > 0 ? (
                              <Select
                                value={null}
                                items={STATUS_LABELS}
                                disabled={isUpdating}
                                onValueChange={(value) => {
                                  if (value) {
                                    void handleInlineStatusChange(
                                      item.id,
                                      value as AdminOrderStatus,
                                    );
                                  }
                                }}
                              >
                                <SelectTrigger
                                  aria-label={`Change status ${item.order_number}`}
                                  className="mt-2 h-8 min-w-36 px-2 text-xs"
                                >
                                  <SelectValue
                                    placeholder={
                                      isUpdating
                                        ? "Updating..."
                                        : "Change status"
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {transitions.map((target) => (
                                    <SelectItem key={target} value={target}>
                                      {STATUS_LABELS[target]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : null}
                          </td>
                          <td className="px-3 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Link
                                href={`/admin/orders/${item.id}`}
                                className={buttonVariants({
                                  variant: "outline",
                                  size: "sm",
                                })}
                              >
                                View
                              </Link>
                              {canTakeDuplicateQuickAction(
                                item.status,
                                item.duplicate_of_id,
                                item.duplicate_of_order_number,
                                permissions,
                              ) &&
                              item.duplicate_of_id != null &&
                              item.duplicate_of_order_number ? (
                                <>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      setDuplicateAction({
                                        orderId: item.id,
                                        orderNumber: item.order_number,
                                        targetOrderId: item.duplicate_of_id!,
                                        targetOrderNumber:
                                          item.duplicate_of_order_number!,
                                        mode: "merge",
                                      })
                                    }
                                  >
                                    Merge
                                  </Button>
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                    onClick={() =>
                                      setDuplicateAction({
                                        orderId: item.id,
                                        orderNumber: item.order_number,
                                        targetOrderId: item.duplicate_of_id!,
                                        targetOrderNumber:
                                          item.duplicate_of_order_number!,
                                        mode: "cancel",
                                      })
                                    }
                                  >
                                    Cancel dup
                                  </Button>
                                </>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  Page {data.page} of {totalPages}
                </p>
                <Pagination className="mx-0 w-auto justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        disabled={page <= 1}
                        onClick={() => {
                          setPage((current) => Math.max(1, current - 1));
                          setSelectedIds(new Set());
                        }}
                      />
                    </PaginationItem>
                    {paginationRange.map((entry, index) => (
                      <PaginationItem
                        key={
                          entry === "ellipsis"
                            ? `ellipsis-${index}`
                            : `page-${entry}`
                        }
                      >
                        {entry === "ellipsis" ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink
                            isActive={entry === data.page}
                            onClick={() => {
                              setPage(entry);
                              setSelectedIds(new Set());
                            }}
                          >
                            {entry}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext
                        disabled={page >= totalPages}
                        onClick={() => {
                          setPage((current) =>
                            Math.min(totalPages, current + 1),
                          );
                          setSelectedIds(new Set());
                        }}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </>
          )}
        </CardContent>
      </Card>
        </>
      )}

      <AdminOrderDuplicateActionModal
        target={duplicateAction}
        onClose={() => setDuplicateAction(null)}
      />
    </section>
  );
}
