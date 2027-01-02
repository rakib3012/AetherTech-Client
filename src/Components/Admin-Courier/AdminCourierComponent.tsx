"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw, Scale, Search, Truck } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { AdminModal } from "@/Components/ui/admin-modal";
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
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import {
  useAdminConsignments,
  useReconcileConsignment,
  useSyncActiveConsignments,
  useSyncConsignment,
} from "@/lib/hooks/api/courier";
import {
  formatBdt,
  formatDhakaDateTime,
  ORDER_STATUSES,
} from "@/lib/orders/adminOrderState";
import type { AdminOrderStatus } from "@/lib/types/adminOrderTypes";
import type {
  ConsignmentListItem,
  ReconciledFilter,
} from "@/lib/types/courierTypes";
import {
  computeDiscrepancyPreview,
  reconcileConsignmentSchema,
  type ReconcileConsignmentFormValues,
} from "@/lib/validation/courierSchemas";

interface AdminCourierComponentProps {
  permissions: string[];
}

type StatusFilterValue = "all" | AdminOrderStatus;

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

const RECONCILED_FILTER_LABELS: Record<ReconciledFilter, string> = {
  all: "All",
  unreconciled: "Waiting for cash",
  reconciled: "Cash recorded",
  discrepancy: "Amount mismatch",
};

const TEXTAREA_CLASSES =
  "flex min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function isAdminOrderStatus(value: string): value is AdminOrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your admin session has expired. Please sign in again.";
    }
    if (error.status === 403) {
      return "You do not have permission to perform this action.";
    }
    return error.detail || fallback;
  }
  return fallback;
}

function isNonZeroDecimal(value: string | null | undefined): boolean {
  if (!value) return false;
  const digits = value.replace(/[^0-9]/g, "");
  return digits.length > 0 && /[1-9]/.test(digits);
}

function ReconcileConsignmentModal({
  item,
  onClose,
}: {
  item: ConsignmentListItem | null;
  onClose: () => void;
}) {
  const reconcileMutation = useReconcileConsignment();

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors },
  } = useForm<ReconcileConsignmentFormValues>({
    resolver: zodResolver(reconcileConsignmentSchema),
    defaultValues: {
      collected_amount: item?.collected_amount ?? item?.cod_amount ?? "",
      note: item?.reconciliation_note ?? "",
    },
  });

  const collectedValue = useWatch({ control, name: "collected_amount" }) ?? "";

  if (!item) return null;

  const preview = computeDiscrepancyPreview(item.cod_amount, collectedValue);

  const onSubmit = async (values: ReconcileConsignmentFormValues) => {
    try {
      await reconcileMutation.mutateAsync({
        consignmentId: item.id,
        payload: {
          collected_amount: values.collected_amount.trim(),
          note: values.note?.trim() ? values.note.trim() : null,
        },
      });
      toast.success(`Cash recorded for ${item.order_number}.`);
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.collected_amount) {
          setError("collected_amount", {
            type: "server",
            message: error.fieldErrors.collected_amount,
          });
        }
        if (error.fieldErrors.note) {
          setError("note", {
            type: "server",
            message: error.fieldErrors.note,
          });
        }
      }
      toast.error(getErrorMessage(error, "Could not save cash record."));
    }
  };

  return (
    <AdminModal
      open={Boolean(item)}
      onClose={onClose}
      title={`${item.reconciled_at ? "Update cash" : "Record cash"} · ${item.order_number}`}
      description={`Parcel ${item.consignment_id} (${item.customer_name})`}
      maxWidthClassName="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="rounded-md border border-border bg-muted/30 p-3.5 text-sm">
          <div className="flex items-center justify-between gap-4">
            <span className="text-muted-foreground">Expected COD amount</span>
            <span className="font-semibold tabular-nums">
              {formatBdt(item.cod_amount)}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between gap-4 border-t border-border pt-2">
            <span className="text-muted-foreground">
              Amount difference (collected − expected)
            </span>
            {preview ? (
              <span
                className={`font-semibold tabular-nums ${
                  preview.paisa === 0
                    ? "text-emerald-700 dark:text-emerald-400"
                    : "text-destructive"
                }`}
              >
                {preview.paisa > 0 ? "+" : ""}
                {formatBdt(preview.decimal)}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reconcile-collected-amount">
            Collected amount (BDT)
          </Label>
          <Input
            id="reconcile-collected-amount"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            aria-invalid={Boolean(errors.collected_amount)}
            {...register("collected_amount")}
          />
          {errors.collected_amount ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.collected_amount.message}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Enter the exact BDT amount collected by Steadfast (0 or more, up
              to 2 decimal places).
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="reconcile-note">Note (optional)</Label>
          <textarea
            id="reconcile-note"
            maxLength={1000}
            className={TEXTAREA_CLASSES}
            placeholder="Add settlement reference or amount mismatch explanation..."
            aria-invalid={Boolean(errors.note)}
            {...register("note")}
          />
          {errors.note ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.note.message}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Up to 1000 characters. Recorded in the audit log.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={reconcileMutation.isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={reconcileMutation.isPending}>
            {reconcileMutation.isPending ? "Saving..." : "Save cash record"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

export function AdminCourierComponent({
  permissions,
}: AdminCourierComponentProps) {
  const canDispatch = permissions.includes("order:dispatch");
  const canReconcile = permissions.includes("courier:reconcile");

  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [reconciledFilter, setReconciledFilter] =
    useState<ReconciledFilter>("all");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(20);
  const [syncingId, setSyncingId] = useState<number | null>(null);
  const [reconcileTarget, setReconcileTarget] =
    useState<ConsignmentListItem | null>(null);

  const listQuery = useAdminConsignments({
    status: statusFilter === "all" ? undefined : statusFilter,
    reconciled: reconciledFilter,
    search: appliedSearch || undefined,
    page,
    page_size: pageSize,
  });

  const syncSingle = useSyncConsignment();
  const syncActive = useSyncActiveConsignments();

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleSyncAllActive = async () => {
    try {
      const result = await syncActive.mutateAsync();
      toast.success(
        `Refreshed active parcels: ${result.checked} checked, ${result.updated} updated, ${result.failed} failed.`,
      );
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not refresh active parcels."),
      );
    }
  };

  const handleSyncRow = async (item: ConsignmentListItem) => {
    setSyncingId(item.id);
    try {
      await syncSingle.mutateAsync(item.id);
      toast.success(`Refreshed courier status for ${item.order_number}.`);
    } catch (error) {
      toast.error(
        getErrorMessage(error, `Could not refresh ${item.order_number}.`),
      );
    } finally {
      setSyncingId(null);
    }
  };

  const data = listQuery.data;
  const summary = data?.summary;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;
  const paginationRange = getPaginationRange(page, totalPages);

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Truck className="size-6 text-primary" aria-hidden="true" />
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Courier &amp; Cash Collection
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Track Steadfast parcels, refresh delivery statuses, and record
            collected Cash on Delivery amounts.
          </p>
        </div>

        {canDispatch ? (
          <Button
            type="button"
            variant="outline"
            disabled={syncActive.isPending}
            onClick={() => void handleSyncAllActive()}
          >
            <RefreshCw
              className={`size-4 ${syncActive.isPending ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {syncActive.isPending
              ? "Refreshing..."
              : "Refresh courier statuses"}
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total COD</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {summary ? (
                formatBdt(summary.total_cod_amount)
              ) : (
                <Skeleton className="h-7 w-24" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Collected</CardDescription>
            <CardTitle className="text-xl text-emerald-700 tabular-nums dark:text-emerald-400">
              {summary ? (
                formatBdt(summary.total_collected_amount)
              ) : (
                <Skeleton className="h-7 w-24" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending COD</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {summary ? (
                formatBdt(summary.pending_cod_amount)
              ) : (
                <Skeleton className="h-7 w-24" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Waiting for cash</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {summary ? (
                summary.unreconciled_count
              ) : (
                <Skeleton className="h-7 w-12" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Cash recorded</CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {summary ? (
                summary.reconciled_count
              ) : (
                <Skeleton className="h-7 w-12" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Amount mismatch</CardDescription>
            <CardTitle
              className={`text-xl tabular-nums ${
                summary && summary.discrepancy_count > 0
                  ? "text-destructive"
                  : ""
              }`}
            >
              {summary ? (
                summary.discrepancy_count
              ) : (
                <Skeleton className="h-7 w-12" />
              )}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-1 flex-wrap items-center gap-2"
            >
              <div className="relative min-w-60 flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search order #, parcel ID, tracking code, customer..."
                  className="pl-9"
                  aria-label="Search parcels"
                />
              </div>
              <Button type="submit" variant="outline">
                Search
              </Button>
              {appliedSearch ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setSearchInput("");
                    setAppliedSearch("");
                    setPage(1);
                  }}
                >
                  Clear
                </Button>
              ) : null}
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-44">
                <Select
                  value={statusFilter}
                  onValueChange={(value) => {
                    if (
                      value === "all" ||
                      (typeof value === "string" && isAdminOrderStatus(value))
                    ) {
                      setStatusFilter(value);
                      setPage(1);
                    }
                  }}
                >
                  <SelectTrigger aria-label="Filter by status">
                    <SelectValue>
                      {statusFilter === "all" ? "All statuses" : statusFilter}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {ORDER_STATUSES.map((status) => (
                      <SelectItem key={status} value={status}>
                        {status}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-44">
                <Select
                  value={reconciledFilter}
                  onValueChange={(value) => {
                    if (
                      value === "all" ||
                      value === "unreconciled" ||
                      value === "reconciled" ||
                      value === "discrepancy"
                    ) {
                      setReconciledFilter(value);
                      setPage(1);
                    }
                  }}
                >
                  <SelectTrigger aria-label="Filter by cash status">
                    <SelectValue>
                      {RECONCILED_FILTER_LABELS[reconciledFilter]}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="unreconciled">
                      Waiting for cash
                    </SelectItem>
                    <SelectItem value="reconciled">Cash recorded</SelectItem>
                    <SelectItem value="discrepancy">
                      Amount mismatch
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  Rows
                </span>
                <div className="w-20">
                  <Select
                    value={String(pageSize)}
                    onValueChange={(value) => {
                      const parsed = Number(value);
                      if (parsed === 10 || parsed === 20 || parsed === 50) {
                        setPageSize(parsed);
                        setPage(1);
                      }
                    }}
                  >
                    <SelectTrigger aria-label="Rows per page">
                      <SelectValue>{pageSize}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_SIZE_OPTIONS.map((size) => (
                        <SelectItem key={size} value={String(size)}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {data
                ? `Showing ${data.items.length} of ${data.total} parcel${data.total === 1 ? "" : "s"}`
                : "Loading parcels..."}
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {listQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-14 w-full" />
              ))}
            </div>
          ) : listQuery.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {getErrorMessage(
                listQuery.error,
                "Could not load courier parcels.",
              )}
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No parcels match the current filters.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-medium text-muted-foreground">
                      <th scope="col" className="py-2.5 pr-4">
                        Order #
                      </th>
                      <th scope="col" className="py-2.5 pr-4">
                        Customer
                      </th>
                      <th scope="col" className="py-2.5 pr-4">
                        Parcel / Tracking
                      </th>
                      <th scope="col" className="py-2.5 pr-4">
                        Courier Status
                      </th>
                      <th scope="col" className="py-2.5 pr-4 text-right">
                        COD Amount
                      </th>
                      <th scope="col" className="py-2.5 pr-4 text-right">
                        Collected / Mismatch
                      </th>
                      <th scope="col" className="py-2.5 pr-4">
                        Cash Status
                      </th>
                      <th scope="col" className="py-2.5 text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.items.map((item) => {
                      const isRowSyncing = syncingId === item.id;
                      const hasDiscrepancy = isNonZeroDecimal(
                        item.discrepancy_amount,
                      );

                      return (
                        <tr key={item.id} className="align-top">
                          <td className="py-3 pr-4 whitespace-nowrap">
                            <Link
                              href={`/admin/orders/${item.order_id}`}
                              className="font-mono font-semibold text-primary hover:underline"
                            >
                              {item.order_number}
                            </Link>
                            <div className="mt-1 text-xs text-muted-foreground">
                              {item.order_status}
                            </div>
                          </td>

                          <td className="py-3 pr-4">
                            <div className="font-medium">
                              {item.customer_name}
                            </div>
                            <div className="font-mono text-xs text-muted-foreground">
                              {item.customer_phone}
                            </div>
                          </td>

                          <td className="py-3 pr-4 font-mono text-xs">
                            <div className="font-medium text-foreground">
                              {item.consignment_id}
                            </div>
                            <div className="mt-0.5 text-muted-foreground">
                              {item.tracking_code ?? "—"}
                            </div>
                          </td>

                          <td className="py-3 pr-4">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {item.mapped_status ? (
                                isAdminOrderStatus(item.mapped_status) ? (
                                  <AdminOrderStatusBadge
                                    status={item.mapped_status}
                                  />
                                ) : (
                                  <Badge variant="secondary">
                                    {item.mapped_status}
                                  </Badge>
                                )
                              ) : (
                                <Badge variant="outline">Unmapped</Badge>
                              )}
                            </div>
                            <div className="mt-1 font-mono text-xs text-muted-foreground">
                              {item.raw_status}
                            </div>
                            {item.last_synced_at ? (
                              <div className="mt-0.5 text-[11px] text-muted-foreground">
                                Synced {formatDhakaDateTime(item.last_synced_at)}
                              </div>
                            ) : null}
                          </td>

                          <td className="py-3 pr-4 text-right font-medium whitespace-nowrap tabular-nums">
                            {formatBdt(item.cod_amount)}
                          </td>

                          <td className="py-3 pr-4 text-right whitespace-nowrap tabular-nums">
                            {item.collected_amount != null ? (
                              <>
                                <div className="font-medium">
                                  {formatBdt(item.collected_amount)}
                                </div>
                                {item.discrepancy_amount != null ? (
                                  <div
                                    className={`mt-0.5 text-xs ${
                                      hasDiscrepancy
                                        ? "font-medium text-destructive"
                                        : "text-emerald-700 dark:text-emerald-400"
                                    }`}
                                  >
                                    {hasDiscrepancy
                                      ? `Diff: ${formatBdt(item.discrepancy_amount)}`
                                      : "Matched"}
                                  </div>
                                ) : null}
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground">
                                —
                              </span>
                            )}
                          </td>

                          <td className="py-3 pr-4">
                            {item.reconciled_at ? (
                              <div className="space-y-1">
                                <Badge variant="secondary">Cash recorded</Badge>
                                <div className="text-xs text-muted-foreground whitespace-nowrap">
                                  {formatDhakaDateTime(item.reconciled_at)}
                                </div>
                                {item.reconciled_by_name ? (
                                  <div className="text-xs text-muted-foreground">
                                    {item.reconciled_by_name}
                                  </div>
                                ) : null}
                              </div>
                            ) : (
                              <Badge variant="outline">Waiting for cash</Badge>
                            )}
                          </td>

                          <td className="py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {canDispatch ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={isRowSyncing || syncSingle.isPending}
                                  onClick={() => void handleSyncRow(item)}
                                >
                                  <RefreshCw
                                    className={`size-3.5 ${isRowSyncing ? "animate-spin" : ""}`}
                                    aria-hidden="true"
                                  />
                                  {isRowSyncing ? "Refreshing..." : "Refresh"}
                                </Button>
                              ) : null}

                              {canReconcile ? (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant={
                                    item.reconciled_at ? "ghost" : "default"
                                  }
                                  onClick={() => setReconcileTarget(item)}
                                >
                                  <Scale
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  {item.reconciled_at
                                    ? "Update cash"
                                    : "Record cash"}
                                </Button>
                              ) : null}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-4 sm:flex-row">
                <p className="text-xs text-muted-foreground">
                  Page {data.page} of {totalPages} ({data.total} total)
                </p>

                <Pagination className="mx-0 w-auto justify-end">
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        disabled={page <= 1}
                        onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      />
                    </PaginationItem>

                    {paginationRange.map((entry, index) => (
                      <PaginationItem key={`${entry}-${index}`}>
                        {entry === "ellipsis" ? (
                          <PaginationEllipsis />
                        ) : (
                          <PaginationLink
                            isActive={entry === page}
                            onClick={() => setPage(entry)}
                          >
                            {entry}
                          </PaginationLink>
                        )}
                      </PaginationItem>
                    ))}

                    <PaginationItem>
                      <PaginationNext
                        disabled={page >= totalPages}
                        onClick={() =>
                          setPage((prev) => Math.min(totalPages, prev + 1))
                        }
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {reconcileTarget ? (
        <ReconcileConsignmentModal
          key={reconcileTarget.id}
          item={reconcileTarget}
          onClose={() => setReconcileTarget(null)}
        />
      ) : null}
    </section>
  );
}
