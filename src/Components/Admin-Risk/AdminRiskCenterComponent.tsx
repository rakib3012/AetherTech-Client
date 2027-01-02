"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertTriangle,
  ChevronDown,
  Plus,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { AdminModal } from "@/Components/ui/admin-modal";
import {
  AdminTablePagination,
  AdminTableSummaryBar,
} from "@/Components/ui/admin-table-pagination";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import {
  useAddBlacklist,
  useAddWhitelist,
  useBlacklist,
  useBlacklistSuggestions,
  useDeleteBlacklist,
  useDeleteWhitelist,
  useFlaggedOrders,
  useRiskRules,
  useUpdateRiskRules,
  useWhitelist,
} from "@/lib/hooks/api/risk";
import {
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import type {
  FlaggedOrderReason,
  RiskBand,
  RiskRules,
  RiskRulesUpdatePayload,
} from "@/lib/types/riskTypes";
import { cn } from "@/lib/utils";
import {
  getBdPhoneValidationError,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";
import {
  phoneRiskEntrySchema,
  riskRulesSchema,
  type PhoneRiskEntryFormValues,
  type RiskRulesFormValues,
} from "@/lib/validation/riskSchemas";

type RiskTabKey = "flagged" | "blacklist" | "whitelist" | "rules";
type BandFilterValue = "all" | RiskBand;
type FlaggedStatusScope = "active" | "all";

const TEXTAREA_CLASSES =
  "flex min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

const BAND_LABELS: Record<BandFilterValue, string> = {
  all: "All flagged",
  High: "High",
  Medium: "Medium",
  Low: "Low",
};

const FLAGGED_STATUS_SCOPE_LABELS: Record<FlaggedStatusScope, string> = {
  active: "Active (Pending & Hold)",
  all: "All statuses",
};

const ACTIVE_REVIEW_STATUSES = new Set(["Pending", "Hold"]);

function isInternalFallbackReason(reason: FlaggedOrderReason): boolean {
  if (reason.points !== 0) return false;
  const text = `${reason.code ?? ""} ${reason.label}`.toLowerCase();
  return (
    text.includes("unavailable") ||
    text.includes("fell back") ||
    text.includes("fallback") ||
    text.includes("provider")
  );
}

function getBandBadgeProps(band: RiskBand): {
  variant: "destructive" | "secondary" | "outline";
  className?: string;
} {
  if (band === "High") {
    return { variant: "destructive" };
  }
  if (band === "Medium") {
    return {
      variant: "outline",
      className:
        "border-amber-500/35 bg-amber-500/15 text-amber-800 dark:text-amber-300",
    };
  }
  return { variant: "secondary" };
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 403) {
      return "You do not have permission to perform this action.";
    }
    return error.detail || fallback;
  }
  return fallback;
}

function PhoneEntryModal({
  mode,
  open,
  onClose,
}: {
  mode: "blacklist" | "whitelist";
  open: boolean;
  onClose: () => void;
}) {
  const addBlacklist = useAddBlacklist();
  const addWhitelist = useAddWhitelist();
  const isBlacklist = mode === "blacklist";
  const isSubmitting = addBlacklist.isPending || addWhitelist.isPending;

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    reset,
    control,
    formState: { errors, isSubmitted },
  } = useForm<PhoneRiskEntryFormValues>({
    resolver: zodResolver(phoneRiskEntrySchema),
    defaultValues: {
      phone: "",
      reason: "",
    },
  });

  const phoneValue = useWatch({ control, name: "phone" }) ?? "";
  const livePhoneWarning =
    phoneValue.length > 0 ? getBdPhoneValidationError(phoneValue) : null;
  const displayedPhoneError =
    errors.phone?.message ?? (isSubmitted ? null : livePhoneWarning);

  const handleClose = () => {
    reset();
    onClose();
  };

  const onSubmit = async (values: PhoneRiskEntryFormValues) => {
    const payload = {
      phone: sanitizeBdPhoneInput(values.phone),
      reason: values.reason.trim(),
    };

    try {
      if (isBlacklist) {
        await addBlacklist.mutateAsync(payload);
        toast.success(`Added ${payload.phone} to the blacklist.`);
      } else {
        await addWhitelist.mutateAsync(payload);
        toast.success(`Added ${payload.phone} to the whitelist.`);
      }
      reset();
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.phone) {
          setError("phone", {
            type: "server",
            message: error.fieldErrors.phone,
          });
        }
        if (error.fieldErrors.reason) {
          setError("reason", {
            type: "server",
            message: error.fieldErrors.reason,
          });
        }
      }
      toast.error(
        getErrorMessage(
          error,
          isBlacklist
            ? "Could not add phone number to the blacklist."
            : "Could not add phone number to the whitelist.",
        ),
      );
    }
  };

  return (
    <AdminModal
      open={open}
      onClose={handleClose}
      title={isBlacklist ? "Add to Blacklist" : "Add to Whitelist"}
      description={
        isBlacklist
          ? "Blacklisted numbers still receive a neutral checkout confirmation, but are scored 100 (High risk) and never hold stock. If it is currently whitelisted, it will be moved to the blacklist."
          : "Whitelisted numbers are treated as Trusted and skip the ৳10,000 Medium-band value override, while other risk signals and ৳30,000+ approval rules still apply. If it is currently blacklisted, it will be moved to the whitelist."
      }
      maxWidthClassName="max-w-lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor={`risk-${mode}-phone`}>Phone number</Label>
          <Input
            id={`risk-${mode}-phone`}
            type="tel"
            inputMode="numeric"
            maxLength={11}
            placeholder="017XXXXXXXX"
            value={phoneValue}
            onChange={(event) => {
              const sanitized = sanitizeBdPhoneInput(event.target.value);
              setValue("phone", sanitized, { shouldValidate: isSubmitted });
            }}
            aria-invalid={Boolean(displayedPhoneError)}
          />
          {displayedPhoneError ? (
            <p role="alert" className="text-xs text-destructive">
              {displayedPhoneError}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Enter an 11-digit Bangladesh mobile number (013–019).
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={`risk-${mode}-reason`}>Reason</Label>
          <textarea
            id={`risk-${mode}-reason`}
            className={TEXTAREA_CLASSES}
            placeholder={
              isBlacklist
                ? "Explain why this number is being blacklisted..."
                : "Explain why this number should be whitelisted..."
            }
            aria-invalid={Boolean(errors.reason)}
            {...register("reason")}
          />
          {errors.reason ? (
            <p role="alert" className="text-xs text-destructive">
              {errors.reason.message}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              2 to 500 characters. Recorded in the audit log.
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : isBlacklist
                ? "Add to Blacklist"
                : "Add to Whitelist"}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}

function FlaggedOrdersSection() {
  const [band, setBand] = useState<BandFilterValue>("all");
  const [statusScope, setStatusScope] = useState<FlaggedStatusScope>("active");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const query = useFlaggedOrders({
    band: band === "all" ? undefined : band,
    page,
    page_size: pageSize,
    search: appliedSearch || undefined,
  });

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const allItems = query.data?.items ?? [];
  const visibleItems =
    statusScope === "active"
      ? allItems.filter((order) => ACTIVE_REVIEW_STATUSES.has(order.status))
      : allItems;
  const hiddenCompletedCount = allItems.length - visibleItems.length;

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Flagged Orders</CardTitle>
            <CardDescription>
              Review orders scored by the risk engine. Defaults to active
              Pending and Hold orders so urgent reviews stay focused.
            </CardDescription>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="w-full sm:w-56">
            <Select
              value={statusScope}
              items={FLAGGED_STATUS_SCOPE_LABELS}
              onValueChange={(value) => {
                if (value === "active" || value === "all") {
                  setStatusScope(value);
                }
              }}
            >
              <SelectTrigger aria-label="Filter by order status scope">
                <SelectValue>
                  {FLAGGED_STATUS_SCOPE_LABELS[statusScope]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active (Pending &amp; Hold)</SelectItem>
                <SelectItem value="all">All statuses</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-44">
            <Select
              value={band}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "High" ||
                  value === "Medium" ||
                  value === "Low"
                ) {
                  setBand(value);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger aria-label="Filter by risk band">
                <SelectValue>{BAND_LABELS[band]}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All flagged</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by order number, customer name, or phone..."
                className="pl-9"
                aria-label="Search flagged orders"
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
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {query.data ? (
          <div className="space-y-2">
            <AdminTableSummaryBar
              total={query.data.total}
              page={query.data.page}
              pageSize={pageSize}
              itemLabel="flagged orders"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
            {statusScope === "active" && hiddenCompletedCount > 0 ? (
              <p className="text-xs text-muted-foreground">
                Showing {visibleItems.length} active{" "}
                {visibleItems.length === 1 ? "order" : "orders"} on this page (
                {hiddenCompletedCount} completed/closed{" "}
                {hiddenCompletedCount === 1 ? "order" : "orders"} hidden).{" "}
                <button
                  type="button"
                  onClick={() => setStatusScope("all")}
                  className="font-medium text-primary hover:underline"
                >
                  Show all statuses
                </button>
              </p>
            ) : null}
          </div>
        ) : null}
        {query.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : query.isError ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
          >
            {getErrorMessage(query.error, "Could not load flagged orders.")}
          </div>
        ) : !query.data || allItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No flagged orders match the current filter.
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="space-y-3 rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            <p>
              No active (Pending or Hold) flagged orders on this page.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setStatusScope("all")}
            >
              Show all statuses ({allItems.length})
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-2.5 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Customer / Phone</th>
                    <th className="py-2.5 pr-4">Total</th>
                    <th className="py-2.5 pr-4">Risk Score</th>
                    <th className="py-2.5 pr-4">Reasons</th>
                    <th className="py-2.5">Created (Dhaka)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleItems.map((order) => {
                    const badgeProps = getBandBadgeProps(order.band);
                    const primaryReasons = order.reasons.filter(
                      (reason) => !isInternalFallbackReason(reason),
                    );
                    const systemNotes = order.reasons.filter((reason) =>
                      isInternalFallbackReason(reason),
                    );
                    return (
                      <tr key={order.order_id} className="align-top">
                        <td className="py-3 pr-4">
                          <Link
                            href={`/admin/orders/${order.order_id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {order.order_number}
                          </Link>
                          <div className="mt-1 text-xs text-muted-foreground">
                            {order.status}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="font-medium">
                            {order.customer_name}
                          </div>
                          <div className="font-mono text-xs text-muted-foreground">
                            {order.phone}
                          </div>
                        </td>
                        <td className="py-3 pr-4 font-medium whitespace-nowrap">
                          {formatBdt(order.total)}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{order.score}</span>
                            <Badge
                              variant={badgeProps.variant}
                              className={badgeProps.className}
                            >
                              {order.band}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          {primaryReasons.length === 0 ? (
                            <span className="text-xs text-muted-foreground">
                              No risk factors recorded
                            </span>
                          ) : (
                            <ul className="space-y-1 text-xs">
                              {primaryReasons.map((reason, index) => (
                                <li
                                  key={`${order.order_id}-${reason.code}-${index}`}
                                  className="flex items-baseline justify-between gap-2"
                                >
                                  <span>{reason.label}</span>
                                  <span className="shrink-0 font-mono text-muted-foreground">
                                    {reason.points > 0
                                      ? `+${reason.points}`
                                      : reason.points}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {systemNotes.length > 0 ? (
                            <details className="mt-1.5 text-[11px] text-muted-foreground">
                              <summary className="cursor-pointer select-none hover:text-foreground">
                                {systemNotes.length} system{" "}
                                {systemNotes.length === 1 ? "note" : "notes"}
                              </summary>
                              <ul className="mt-1 space-y-0.5 pl-3">
                                {systemNotes.map((note, index) => (
                                  <li
                                    key={`${order.order_id}-sys-${index}`}
                                    className="list-disc"
                                  >
                                    {note.label}
                                  </li>
                                ))}
                              </ul>
                            </details>
                          ) : null}
                        </td>
                        <td className="py-3 text-xs text-muted-foreground whitespace-nowrap">
                          {formatDhakaDateTime(order.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
          </div>
        )}

        {query.data && query.data.total > 0 ? (
          <AdminTablePagination
            page={query.data.page}
            totalPages={Math.max(
              1,
              Math.ceil(query.data.total / query.data.page_size),
            )}
            onPageChange={setPage}
            ariaLabel="Flagged orders pagination"
          />
        ) : null}
      </CardContent>
    </Card>
  );
}

function BlacklistSection() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [blacklistingPhone, setBlacklistingPhone] = useState<string | null>(
    null,
  );

  const listQuery = useBlacklist({
    page,
    page_size: pageSize,
    search: appliedSearch || undefined,
  });
  const suggestionsQuery = useBlacklistSuggestions();
  const addBlacklist = useAddBlacklist();
  const deleteBlacklist = useDeleteBlacklist();

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleQuickBlacklist = async (phone: string, fakeCount: number) => {
    setBlacklistingPhone(phone);
    try {
      await addBlacklist.mutateAsync({
        phone,
        reason: `Repeated fake orders (${fakeCount} fake marks)`,
      });
      toast.success(`Blacklisted ${phone}.`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not blacklist phone number."));
    } finally {
      setBlacklistingPhone(null);
    }
  };

  const handleRemove = async (entryId: number, phone: string) => {
    try {
      await deleteBlacklist.mutateAsync(entryId);
      setConfirmingId(null);
      if (page > 1 && (listQuery.data?.items.length ?? 0) <= 1) {
        setPage((current) => Math.max(1, current - 1));
      }
      toast.success(`Removed ${phone} from the blacklist.`);
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not remove phone from the blacklist."),
      );
    }
  };

  const suggestions = suggestionsQuery.data;

  return (
    <div className="space-y-6">
      {suggestionsQuery.isError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
        >
          {getErrorMessage(
            suggestionsQuery.error,
            "Could not load blacklist suggestions.",
          )}
        </div>
      ) : suggestions && suggestions.items.length > 0 ? (
        <Card className="border-amber-500/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-5 text-amber-600 dark:text-amber-400" />
              <CardTitle>Suggested for Blacklist</CardTitle>
            </div>
            <CardDescription>
              Phone numbers with at least {suggestions.threshold} Fake orders
              that are not yet blacklisted.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2 pr-4">Latest Customer Name</th>
                    <th className="py-2 pr-4">Fake Orders</th>
                    <th className="py-2 pr-4">Last Fake Order (Dhaka)</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {suggestions.items.map((item) => {
                    const isPending = blacklistingPhone === item.phone;
                    return (
                      <tr key={item.phone}>
                        <td className="py-2.5 pr-4 font-mono font-medium">
                          {item.phone}
                        </td>
                        <td className="py-2.5 pr-4">{item.latest_name}</td>
                        <td className="py-2.5 pr-4">
                          <Badge variant="destructive">
                            {item.fake_count} / {suggestions.threshold} fake
                          </Badge>
                        </td>
                        <td className="py-2.5 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                          {formatDhakaDateTime(item.last_fake_at)}
                        </td>
                        <td className="py-2.5 text-right">
                          <Button
                            type="button"
                            size="sm"
                            variant="destructive"
                            disabled={isPending || addBlacklist.isPending}
                            onClick={() =>
                              handleQuickBlacklist(item.phone, item.fake_count)
                            }
                          >
                            {isPending ? "Blacklisting..." : "Blacklist"}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Blacklisted Phones</CardTitle>
              <CardDescription>
                Blacklisted numbers still receive a neutral checkout
                confirmation, but are scored 100 (High risk) and never hold
                stock.
              </CardDescription>
            </div>
            <Button type="button" onClick={() => setModalOpen(true)}>
              <Plus className="size-4" />
              Add to Blacklist
            </Button>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search blacklisted phone or reason..."
                className="pl-9"
                aria-label="Search blacklist"
              />
            </div>
            <div className="flex items-center gap-2">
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
            </div>
          </form>
        </CardHeader>

        <CardContent className="space-y-4">
          {listQuery.data ? (
            <AdminTableSummaryBar
              total={listQuery.data.total}
              page={listQuery.data.page}
              pageSize={pageSize}
              itemLabel="blacklisted phones"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          ) : null}
          {listQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : listQuery.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {getErrorMessage(listQuery.error, "Could not load blacklist.")}
            </div>
          ) : !listQuery.data || listQuery.data.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No blacklisted phone numbers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                      <th className="py-2.5 pr-4">Phone</th>
                      <th className="py-2.5 pr-4">Reason</th>
                      <th className="py-2.5 pr-4">Added By</th>
                      <th className="py-2.5 pr-4">Added (Dhaka)</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {listQuery.data.items.map((entry) => (
                      <tr key={entry.id} className="align-top">
                        <td className="py-3 pr-4 font-mono font-medium">
                          {entry.phone}
                        </td>
                        <td className="py-3 pr-4">{entry.reason}</td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {entry.added_by_name ?? "System"}
                        </td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                          {formatDhakaDateTime(entry.created_at)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          {confirmingId === entry.id ? (
                            <div className="inline-flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={deleteBlacklist.isPending}
                                onClick={() =>
                                  handleRemove(entry.id, entry.phone)
                                }
                              >
                                {deleteBlacklist.isPending
                                  ? "Removing..."
                                  : "Confirm"}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={deleteBlacklist.isPending}
                                onClick={() => setConfirmingId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setConfirmingId(entry.id)}
                            >
                              <Trash2 className="size-4" />
                              Remove
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>
          )}

          {listQuery.data && listQuery.data.total > 0 ? (
            <AdminTablePagination
              page={listQuery.data.page}
              totalPages={Math.max(
                1,
                Math.ceil(listQuery.data.total / listQuery.data.page_size),
              )}
              onPageChange={setPage}
              ariaLabel="Blacklist pagination"
            />
          ) : null}
        </CardContent>
      </Card>

      <PhoneEntryModal
        mode="blacklist"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}

function WhitelistSection() {
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  const listQuery = useWhitelist({
    page,
    page_size: pageSize,
    search: appliedSearch || undefined,
  });
  const deleteWhitelist = useDeleteWhitelist();

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleRemove = async (entryId: number, phone: string) => {
    try {
      await deleteWhitelist.mutateAsync(entryId);
      setConfirmingId(null);
      if (page > 1 && (listQuery.data?.items.length ?? 0) <= 1) {
        setPage((current) => Math.max(1, current - 1));
      }
      toast.success(`Removed ${phone} from the whitelist.`);
    } catch (error) {
      toast.error(
        getErrorMessage(error, "Could not remove phone from the whitelist."),
      );
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Whitelisted Phones</CardTitle>
              <CardDescription>
                Whitelisted numbers are treated as Trusted and skip the ৳10,000
                Medium-band value override, while other risk signals and
                ৳30,000+ approval rules still apply.
              </CardDescription>
            </div>
            <Button type="button" onClick={() => setModalOpen(true)}>
              <Plus className="size-4" />
              Add to Whitelist
            </Button>
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search whitelisted phone or reason..."
                className="pl-9"
                aria-label="Search whitelist"
              />
            </div>
            <div className="flex items-center gap-2">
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
            </div>
          </form>
        </CardHeader>

        <CardContent className="space-y-4">
          {listQuery.data ? (
            <AdminTableSummaryBar
              total={listQuery.data.total}
              page={listQuery.data.page}
              pageSize={pageSize}
              itemLabel="whitelisted phones"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          ) : null}
          {listQuery.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : listQuery.isError ? (
            <div
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
            >
              {getErrorMessage(listQuery.error, "Could not load whitelist.")}
            </div>
          ) : !listQuery.data || listQuery.data.items.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No whitelisted phone numbers found.
            </div>
          ) : (
            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs font-medium text-muted-foreground">
                      <th className="py-2.5 pr-4">Phone</th>
                      <th className="py-2.5 pr-4">Reason</th>
                      <th className="py-2.5 pr-4">Added By</th>
                      <th className="py-2.5 pr-4">Added (Dhaka)</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {listQuery.data.items.map((entry) => (
                      <tr key={entry.id} className="align-top">
                        <td className="py-3 pr-4 font-mono font-medium">
                          {entry.phone}
                        </td>
                        <td className="py-3 pr-4">{entry.reason}</td>
                        <td className="py-3 pr-4 text-muted-foreground">
                          {entry.added_by_name ?? "System"}
                        </td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground whitespace-nowrap">
                          {formatDhakaDateTime(entry.created_at)}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          {confirmingId === entry.id ? (
                            <div className="inline-flex items-center gap-2">
                              <Button
                                type="button"
                                size="sm"
                                variant="destructive"
                                disabled={deleteWhitelist.isPending}
                                onClick={() =>
                                  handleRemove(entry.id, entry.phone)
                                }
                              >
                                {deleteWhitelist.isPending
                                  ? "Removing..."
                                  : "Confirm"}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                disabled={deleteWhitelist.isPending}
                                onClick={() => setConfirmingId(null)}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={() => setConfirmingId(entry.id)}
                            >
                              <Trash2 className="size-4" />
                              Remove
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
            </div>
          )}

          {listQuery.data && listQuery.data.total > 0 ? (
            <AdminTablePagination
              page={listQuery.data.page}
              totalPages={Math.max(
                1,
                Math.ceil(listQuery.data.total / listQuery.data.page_size),
              )}
              onPageChange={setPage}
              ariaLabel="Whitelist pagination"
            />
          ) : null}
        </CardContent>
      </Card>

      <PhoneEntryModal
        mode="whitelist"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}

function toRulesFormValues(rules: RiskRules): RiskRulesFormValues {
  return {
    base_score: rules.base_score,
    delivered_order_delta: rules.delivered_order_delta,
    delivered_floor: rules.delivered_floor,
    returned_or_fake_delta: rules.returned_or_fake_delta,
    returned_or_fake_cap: rules.returned_or_fake_cap,
    new_customer_high_value_points: rules.new_customer_high_value_points,
    phone_multi_address_threshold: rules.phone_multi_address_threshold,
    phone_multi_address_points: rules.phone_multi_address_points,
    address_multi_phone_threshold: rules.address_multi_phone_threshold,
    address_multi_phone_points: rules.address_multi_phone_points,
    district_mismatch_points: rules.district_mismatch_points,
    quantity_limit: rules.quantity_limit,
    high_quantity_points: rules.high_quantity_points,
    late_night_min_items: rules.late_night_min_items,
    late_night_points: rules.late_night_points,
    ip_multi_phone_threshold: rules.ip_multi_phone_threshold,
    ip_multi_phone_points: rules.ip_multi_phone_points,
    external_ratio_threshold: rules.external_ratio_threshold,
    low_external_ratio_points: rules.low_external_ratio_points,
    strict_mode: rules.strict_mode,
    strict_mode_no_record_points: rules.strict_mode_no_record_points,
    duplicate_override_points: rules.duplicate_override_points,
    low_band_max: rules.low_band_max,
    medium_band_max: rules.medium_band_max,
    fake_blacklist_threshold: rules.fake_blacklist_threshold,
  };
}

const STANDARD_RISK_RULES: RiskRulesFormValues = {
  base_score: 20,
  delivered_order_delta: -15,
  delivered_floor: -30,
  returned_or_fake_delta: 25,
  returned_or_fake_cap: 50,
  new_customer_high_value_points: 15,
  phone_multi_address_threshold: 3,
  phone_multi_address_points: 15,
  address_multi_phone_threshold: 3,
  address_multi_phone_points: 15,
  district_mismatch_points: 20,
  quantity_limit: 5,
  high_quantity_points: 20,
  late_night_min_items: 3,
  late_night_points: 5,
  ip_multi_phone_threshold: 3,
  ip_multi_phone_points: 15,
  external_ratio_threshold: "70.00",
  low_external_ratio_points: 25,
  strict_mode: false,
  strict_mode_no_record_points: 10,
  duplicate_override_points: 10,
  low_band_max: 30,
  medium_band_max: 65,
  fake_blacklist_threshold: 2,
};

const RELAXED_RISK_RULES: RiskRulesFormValues = {
  ...STANDARD_RISK_RULES,
  base_score: 15,
  returned_or_fake_delta: 20,
  returned_or_fake_cap: 40,
  new_customer_high_value_points: 10,
  phone_multi_address_threshold: 4,
  phone_multi_address_points: 10,
  address_multi_phone_threshold: 4,
  address_multi_phone_points: 10,
  district_mismatch_points: 15,
  quantity_limit: 6,
  high_quantity_points: 15,
  late_night_points: 0,
  ip_multi_phone_threshold: 4,
  ip_multi_phone_points: 10,
  external_ratio_threshold: "60.00",
  low_external_ratio_points: 15,
  strict_mode: false,
  strict_mode_no_record_points: 5,
  low_band_max: 45,
  medium_band_max: 80,
  fake_blacklist_threshold: 3,
};

const STRICT_RISK_RULES: RiskRulesFormValues = {
  ...STANDARD_RISK_RULES,
  base_score: 25,
  delivered_order_delta: -10,
  delivered_floor: -25,
  returned_or_fake_delta: 30,
  returned_or_fake_cap: 60,
  new_customer_high_value_points: 20,
  phone_multi_address_threshold: 2,
  phone_multi_address_points: 20,
  address_multi_phone_threshold: 2,
  address_multi_phone_points: 20,
  district_mismatch_points: 25,
  quantity_limit: 4,
  high_quantity_points: 25,
  late_night_min_items: 2,
  late_night_points: 10,
  ip_multi_phone_threshold: 2,
  ip_multi_phone_points: 20,
  external_ratio_threshold: "75.00",
  low_external_ratio_points: 30,
  strict_mode: true,
  strict_mode_no_record_points: 15,
  duplicate_override_points: 15,
  low_band_max: 20,
  medium_band_max: 50,
  fake_blacklist_threshold: 1,
};

const RISK_RULE_PRESETS = [
  {
    key: "relaxed",
    label: "Relaxed",
    summary: "Fewer holds, higher risk band thresholds",
    values: RELAXED_RISK_RULES,
  },
  {
    key: "standard",
    label: "Standard (Default)",
    summary: "Balanced store defaults",
    values: STANDARD_RISK_RULES,
  },
  {
    key: "strict",
    label: "Strict",
    summary: "Stricter thresholds & strict mode enabled",
    values: STRICT_RISK_RULES,
  },
] as const;

const TOP_LEVEL_RISK_FIELDS = new Set<string>([
  "low_band_max",
  "medium_band_max",
  "fake_blacklist_threshold",
  "external_ratio_threshold",
  "strict_mode",
]);

function RiskRulesForm({ initialRules }: { initialRules: RiskRules }) {
  const updateRules = useUpdateRiskRules();
  const [showAdvancedWeights, setShowAdvancedWeights] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<RiskRulesFormValues>({
    resolver: zodResolver(riskRulesSchema),
    defaultValues: toRulesFormValues(initialRules),
  });

  const applyPreset = (label: string, values: RiskRulesFormValues) => {
    reset(values, { keepDefaultValues: true });
    toast.info(`Loaded "${label}" preset. Click Save rules to apply.`);
  };

  const onInvalid = (invalidErrors: Record<string, unknown>) => {
    const hasAdvancedError = Object.keys(invalidErrors).some(
      (field) => !TOP_LEVEL_RISK_FIELDS.has(field),
    );
    if (hasAdvancedError) {
      setShowAdvancedWeights(true);
    }
  };

  const onSubmit = async (values: RiskRulesFormValues) => {
    const payload: RiskRulesUpdatePayload = {
      ...values,
      external_ratio_threshold: values.external_ratio_threshold.trim(),
    };

    try {
      await updateRules.mutateAsync(payload);
      toast.success("Risk rules updated.");
    } catch (error) {
      if (error instanceof ApiError) {
        const knownFields = new Set<string>(Object.keys(values));
        let hasAdvancedServerError = false;
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (knownFields.has(field)) {
            setError(field as keyof RiskRulesFormValues, {
              type: "server",
              message,
            });
            if (!TOP_LEVEL_RISK_FIELDS.has(field)) {
              hasAdvancedServerError = true;
            }
          }
        }
        if (hasAdvancedServerError) {
          setShowAdvancedWeights(true);
        }
      }
      toast.error(getErrorMessage(error, "Could not save risk rules."));
    }
  };

  const renderNumberField = (
    name: Exclude<
      keyof RiskRulesFormValues,
      "strict_mode" | "external_ratio_threshold"
    >,
    label: string,
    helpText?: string,
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={`risk-rule-${name}`}>{label}</Label>
      <Input
        id={`risk-rule-${name}`}
        type="number"
        aria-invalid={Boolean(errors[name])}
        {...register(name, { valueAsNumber: true })}
      />
      {errors[name] ? (
        <p role="alert" className="text-xs text-destructive">
          {errors[name]?.message}
        </p>
      ) : helpText ? (
        <p className="text-xs text-muted-foreground">{helpText}</p>
      ) : null}
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit, onInvalid)}
      className="space-y-6"
      noValidate
    >
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Quick Presets</CardTitle>
            <CardDescription>
              Apply a recommended protection level in one click, then save to
              update store scoring.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() =>
              applyPreset("Standard (Default)", STANDARD_RISK_RULES)
            }
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Reset to defaults
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-3">
          {RISK_RULE_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              onClick={() => applyPreset(preset.label, preset.values)}
              className="rounded-lg border border-border bg-card p-3.5 text-left transition-colors hover:border-primary/60 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="block text-sm font-semibold text-foreground">
                {preset.label}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {preset.summary}
              </span>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Band Thresholds &amp; Suggestions</CardTitle>
          <CardDescription>
            Control how numeric scores map to Low, Medium, and High bands and
            when phones appear in Blacklist Suggestions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {renderNumberField(
              "low_band_max",
              "Low band max (0–98)",
              "Scores up to this value are Low risk.",
            )}
            {renderNumberField(
              "medium_band_max",
              "Medium band max (1–99)",
              "Scores above this value are High risk.",
            )}
            {renderNumberField(
              "fake_blacklist_threshold",
              "Fake blacklist threshold",
              "Minimum Fake orders before suggesting a phone.",
            )}
          </div>

          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="risk-rule-external_ratio_threshold">
                External delivery ratio threshold (%)
              </Label>
              <Input
                id="risk-rule-external_ratio_threshold"
                type="text"
                inputMode="decimal"
                placeholder="70.00"
                aria-invalid={Boolean(errors.external_ratio_threshold)}
                {...register("external_ratio_threshold")}
              />
              {errors.external_ratio_threshold ? (
                <p role="alert" className="text-xs text-destructive">
                  {errors.external_ratio_threshold.message}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Phones below this external courier ratio receive a risk
                  penalty (0–100%).
                </p>
              )}
            </div>

            <label className="flex items-start gap-3 rounded-lg border border-border p-3.5 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 rounded border-input accent-primary"
                {...register("strict_mode")}
              />
              <span>
                <span className="block font-medium">Enable strict mode</span>
                <span className="block text-xs text-muted-foreground">
                  Add penalty points when the external courier provider has no
                  delivery history for a phone number.
                </span>
              </span>
            </label>
          </div>
        </CardContent>
      </Card>

      <div className="rounded-xl border border-border bg-card">
        <button
          type="button"
          aria-expanded={showAdvancedWeights}
          onClick={() => setShowAdvancedWeights((current) => !current)}
          className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div>
            <span className="block text-base font-semibold">
              Advanced scoring weights
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Fine-tune base score, history deltas/caps, velocity thresholds,
              and individual signal point weights.
            </span>
          </div>
          <ChevronDown
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform",
              showAdvancedWeights && "rotate-180",
            )}
            aria-hidden="true"
          />
        </button>

        <div
          className={cn(
            "space-y-6 border-t border-border px-6 py-5",
            !showAdvancedWeights && "hidden",
          )}
        >
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-semibold">
                  Base Score &amp; Order History Weights
                </h3>
                <p className="text-xs text-muted-foreground">
                  Adjust starting score and history adjustments for past
                  delivered, returned, or fake orders.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {renderNumberField("base_score", "Base score")}
                {renderNumberField(
                  "delivered_order_delta",
                  "Delivered order delta (≤ 0)",
                  "Points deducted per delivered order.",
                )}
                {renderNumberField(
                  "delivered_floor",
                  "Delivered floor (≤ 0)",
                  "Maximum negative deduction from deliveries.",
                )}
                {renderNumberField(
                  "returned_or_fake_delta",
                  "Returned / Fake delta",
                  "Points added per returned or fake order.",
                )}
                {renderNumberField(
                  "returned_or_fake_cap",
                  "Returned / Fake cap",
                  "Maximum total points from returns or fakes.",
                )}
                {renderNumberField(
                  "new_customer_high_value_points",
                  "New customer high-value points",
                )}
              </div>
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <div>
                <h3 className="text-sm font-semibold">
                  Order &amp; Identity Signal Weights
                </h3>
                <p className="text-xs text-muted-foreground">
                  Configure velocity, mismatch, quantity, late-night, external
                  penalty, and duplicate override signals.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {renderNumberField(
                  "phone_multi_address_threshold",
                  "Phone multi-address threshold",
                )}
                {renderNumberField(
                  "phone_multi_address_points",
                  "Phone multi-address points",
                )}
                {renderNumberField(
                  "address_multi_phone_threshold",
                  "Address multi-phone threshold",
                )}
                {renderNumberField(
                  "address_multi_phone_points",
                  "Address multi-phone points",
                )}
                {renderNumberField(
                  "district_mismatch_points",
                  "District mismatch points",
                )}
                {renderNumberField("quantity_limit", "High quantity threshold")}
                {renderNumberField(
                  "high_quantity_points",
                  "High quantity points",
                )}
                {renderNumberField(
                  "late_night_min_items",
                  "Late-night minimum items",
                )}
                {renderNumberField("late_night_points", "Late-night points")}
                {renderNumberField(
                  "ip_multi_phone_threshold",
                  "IP multi-phone threshold",
                )}
                {renderNumberField(
                  "ip_multi_phone_points",
                  "IP multi-phone points",
                )}
                {renderNumberField(
                  "duplicate_override_points",
                  "Duplicate override points",
                )}
                {renderNumberField(
                  "low_external_ratio_points",
                  "Low external ratio points",
                )}
                {renderNumberField(
                  "strict_mode_no_record_points",
                  "Strict mode no-record points",
                )}
              </div>
            </div>
          </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button type="submit" disabled={updateRules.isPending || !isDirty}>
          {updateRules.isPending ? "Saving..." : "Save rules"}
        </Button>
      </div>
    </form>
  );
}

function RiskRulesSection() {
  const rulesQuery = useRiskRules();

  if (rulesQuery.isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 9 }, (_, index) => (
            <Skeleton key={index} className="h-14 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (rulesQuery.isError || !rulesQuery.data) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
      >
        {getErrorMessage(rulesQuery.error, "Could not load risk rules.")}
      </div>
    );
  }

  return (
    <RiskRulesForm
      key={JSON.stringify(rulesQuery.data)}
      initialRules={rulesQuery.data}
    />
  );
}

export function AdminRiskCenterComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canViewFlagged = permissions.includes("order:view");
  const canManageLists = permissions.includes("customer:block");
  const canManageRules = permissions.includes("settings:manage");

  const tabs: {
    key: RiskTabKey;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    visible: boolean;
  }[] = [
    {
      key: "flagged",
      label: "Flagged Orders",
      icon: AlertTriangle,
      visible: canViewFlagged,
    },
    {
      key: "blacklist",
      label: "Blacklist",
      icon: ShieldAlert,
      visible: canManageLists,
    },
    {
      key: "whitelist",
      label: "Whitelist",
      icon: ShieldCheck,
      visible: canManageLists,
    },
    {
      key: "rules",
      label: "Risk Rules",
      icon: SlidersHorizontal,
      visible: canManageRules,
    },
  ];

  const visibleTabs = tabs.filter((tab) => tab.visible);
  const [activeTab, setActiveTab] = useState<RiskTabKey>(
    visibleTabs[0]?.key ?? "flagged",
  );

  const currentTab = visibleTabs.some((tab) => tab.key === activeTab)
    ? activeTab
    : visibleTabs[0]?.key;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Risk Center</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {canManageRules
            ? "Monitor flagged COD orders, manage phone blacklists and whitelists, and tune risk scoring rules."
            : canManageLists
              ? "Monitor flagged COD orders and manage phone blacklists and whitelists."
              : "Review flagged COD orders."}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Risk Center sections"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {visibleTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {currentTab === "flagged" ? <FlaggedOrdersSection /> : null}
      {currentTab === "blacklist" ? <BlacklistSection /> : null}
      {currentTab === "whitelist" ? <WhitelistSection /> : null}
      {currentTab === "rules" ? <RiskRulesSection /> : null}
    </div>
  );
}
