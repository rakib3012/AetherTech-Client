"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AdminOrderCustomForm } from "@/Components/Admin-Orders/AdminOrderCustomForm";
import { AdminOrdersSkeleton } from "@/Components/Admin-Orders/AdminOrdersSkeleton";
import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Card, CardContent, CardHeader } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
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
import { en } from "@/lib/i18n/en";
import {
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

type StatusTab = AdminOrderStatus | "all";

interface AdminOrdersComponentProps {
  permissions: string[];
  initialStatus?: StatusTab;
}

const copy = en.adminOrders;
const PAGE_SIZE = 20;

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
  const [appliedProductId, setAppliedProductId] = useState<number | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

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

  const listParams: AdminOrderListParams = {
    status: activeStatus === "all" ? undefined : activeStatus,
    search: debouncedSearch || undefined,
    product_id: appliedProductId,
    page,
    page_size: PAGE_SIZE,
  };

  const orders = useAdminOrders(listParams, { enabled: canView });
  const updateStatus = useUpdateAdminOrderStatus();
  const exportCsv = useAdminOrdersCsvExport();

  if (!canView) {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">{copy.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view orders.
        </p>
      </section>
    );
  }

  if (orders.isPending) {
    return <AdminOrdersSkeleton />;
  }

  if (orders.isError || !orders.data) {
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">{copy.loadError}</h1>
        <p className="text-sm text-muted-foreground">{copy.loadErrorDescription}</p>
        <Button
          variant="outline"
          onClick={() => void queryClient.invalidateQueries({ queryKey: ["admin-orders"] })}
        >
          {copy.retry}
        </Button>
      </section>
    );
  }

  const data = orders.data;
  const totalPages = Math.max(1, Math.ceil(data.total / data.page_size));
  const allPageSelected =
    data.items.length > 0 && data.items.every((item) => selectedIds.has(item.id));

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
    status: activeStatus === "all" ? undefined : activeStatus,
    search: debouncedSearch || undefined,
    product_id: appliedProductId,
  };

  const triggerDownload = (csv: string) => {
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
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
      setActionError(error instanceof ApiError ? error.detail : copy.exportError);
    }
  };

  const handleInlineStatusChange = async (orderId: number, target: AdminOrderStatus) => {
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
        setStatusNotice(note ? `${copy.detail.stockHoldNotice} ${note}` : copy.detail.stockHoldNotice);
      }
    } catch (error) {
      setActionError(error instanceof ApiError ? error.detail : copy.statusUpdateError);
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
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{copy.title}</h1>
          <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canCreateCustom ? (
            <Button
              variant={showCustomForm ? "secondary" : "default"}
              onClick={() => setShowCustomForm((current) => !current)}
            >
              {showCustomForm ? copy.closeCustomOrder : copy.customOrderToggle}
            </Button>
          ) : null}
          {canExport ? (
            <Button
              variant="outline"
              disabled={exportCsv.isPending}
              onClick={() => void handleExport()}
            >
              {exportCsv.isPending
                ? copy.exportingCsv
                : selectedIds.size > 0
                  ? `${copy.exportSelected} (${selectedIds.size})`
                  : copy.exportCsv}
            </Button>
          ) : null}
        </div>
      </div>

      {showCustomForm && canCreateCustom ? (
        <AdminOrderCustomForm
          onCancel={() => setShowCustomForm(false)}
          onCreated={(orderId) => {
            router.push(`/admin/orders/${orderId}`);
          }}
        />
      ) : null}

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={copy.statusesLabel}>
        {(["all", ...ORDER_STATUSES] as const).map((status) => {
          const isActive = activeStatus === status;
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
              {status === "all" ? copy.allStatuses : copy.statusLabels[status]}
            </button>
          );
        })}
      </div>

      {actionError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {actionError}
        </p>
      ) : null}
      {statusNotice ? (
        <p role="status" className="rounded-md border border-border bg-muted/50 p-3 text-sm">
          {statusNotice}
        </p>
      ) : null}

      <Card>
        <CardHeader className="gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-72">
              <Label htmlFor="orders-search">{copy.searchLabel}</Label>
              <Input
                id="orders-search"
                className="mt-1"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder={copy.searchPlaceholder}
              />
            </div>
            <div className="w-full sm:w-44">
              <Label htmlFor="orders-product-filter">{copy.productFilterLabel}</Label>
              <div className="mt-1 flex gap-2">
                <Input
                  id="orders-product-filter"
                  type="number"
                  min={1}
                  value={productIdInput}
                  onChange={(event) => setProductIdInput(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleApplyProductFilter();
                    }
                  }}
                  placeholder={copy.productFilterPlaceholder}
                />
                <Button type="button" variant="outline" onClick={handleApplyProductFilter}>
                  {copy.applyFilter}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.size > 0 ? (
              <span className="text-sm text-muted-foreground">
                {copy.selectedCount(selectedIds.size)}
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
                {copy.clearFilters}
              </Button>
            ) : null}
            <span className="text-sm text-muted-foreground">{copy.totalOrders(data.total)}</span>
          </div>
        </CardHeader>
        <CardContent>
          {data.items.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              {copy.empty}
            </p>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left text-sm">
                  <thead className="border-b border-border text-muted-foreground">
                    <tr>
                      <th scope="col" className="w-10 px-3 py-3">
                        <input
                          type="checkbox"
                          aria-label={copy.selectAll}
                          checked={allPageSelected}
                          onChange={toggleSelectAllPage}
                          className="size-4 rounded border-input"
                        />
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.orderNumber}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.customer}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.location}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.items}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.total}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.status}
                      </th>
                      <th scope="col" className="px-3 py-3 font-medium">
                        {copy.actions}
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
                              aria-label={copy.selectOrder(item.order_number)}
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
                            <p className="mt-1 text-xs text-muted-foreground">
                              {formatDhakaDateTime(item.created_at)}
                            </p>
                          </td>
                          <td className="px-3 py-4">
                            <p className="font-medium">{item.name}</p>
                            <p className="mt-1 text-xs text-muted-foreground">{item.phone}</p>
                          </td>
                          <td className="px-3 py-4">
                            <p>{item.district}</p>
                            <p className="text-xs text-muted-foreground">{item.thana}</p>
                          </td>
                          <td className="px-3 py-4">{item.item_count}</td>
                          <td className="px-3 py-4 font-medium">{formatBdt(item.total)}</td>
                          <td className="px-3 py-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <AdminOrderStatusBadge status={item.status} />
                              {item.cancel_requested &&
                              item.status !== "Cancelled" &&
                              item.status !== "Fake" ? (
                                <Badge variant="destructive">{copy.cancelRequested}</Badge>
                              ) : null}
                            </div>
                            {transitions.length > 0 ? (
                              <Select
                                value={null}
                                items={copy.statusLabels}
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
                                  aria-label={`${copy.changeStatus} ${item.order_number}`}
                                  className="mt-2 h-8 min-w-36 px-2 text-xs"
                                >
                                  <SelectValue
                                    placeholder={
                                      isUpdating ? copy.updating : copy.statusPlaceholder
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {transitions.map((target) => (
                                    <SelectItem key={target} value={target}>
                                      {copy.statusLabels[target]}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : null}
                          </td>
                          <td className="px-3 py-4">
                            <Link
                              href={`/admin/orders/${item.id}`}
                              className={buttonVariants({ variant: "outline", size: "sm" })}
                            >
                              {copy.view}
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {copy.pageOf(data.page, totalPages)}
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page <= 1}
                    onClick={() => {
                      setPage((current) => current - 1);
                      setSelectedIds(new Set());
                    }}
                  >
                    {copy.previous}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={page >= totalPages}
                    onClick={() => {
                      setPage((current) => current + 1);
                      setSelectedIds(new Set());
                    }}
                  >
                    {copy.next}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
