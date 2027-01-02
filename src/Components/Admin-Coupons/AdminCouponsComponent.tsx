"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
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
import { useCreateCoupon } from "@/lib/hooks/api/coupons/createCoupon";
import { useDeleteCoupon } from "@/lib/hooks/api/coupons/deleteCoupon";
import { useGetCoupons } from "@/lib/hooks/api/coupons/getCoupons";
import { useUpdateCoupon } from "@/lib/hooks/api/coupons/updateCoupon";
import type { Coupon, CouponCreatePayload } from "@/lib/types/couponTypes";
import {
  couponFormSchema,
  type CouponFormValues,
} from "@/lib/validation/cmsCouponSchemas";

const COUPON_TYPE_ITEMS: Record<CouponFormValues["type"], string> = {
  fixed: "Fixed amount (BDT)",
  percent: "Percentage (%)",
};

const STATUS_FILTER_ITEMS: Record<"all" | "active" | "inactive", string> = {
  all: "All",
  active: "Active",
  inactive: "Inactive",
};

const DEFAULT_VALUES: CouponFormValues = {
  name: "",
  code: "",
  type: "fixed",
  value: "",
  max_discount: "",
  min_order: "",
  usage_limit: "",
  expires_at: "",
  is_active: true,
};

function toDateTimeLocal(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const DHAKA_DATETIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

function formatExpiry(iso: string | null): string {
  if (!iso) return "No expiry";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DHAKA_DATETIME_FORMATTER.format(date);
}

function isCouponExpired(iso: string | null, referenceNow: number): boolean {
  if (!iso || referenceNow <= 0) return false;
  const timestamp = new Date(iso).getTime();
  return !Number.isNaN(timestamp) && timestamp < referenceNow;
}

export function AdminCouponsComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("coupon:manage");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const isActiveParam: boolean | "all" =
    activeFilter === "all" ? "all" : activeFilter === "active";

  const couponsQuery = useGetCoupons(
    {
      page,
      page_size: pageSize,
      search: search || undefined,
      is_active: isActiveParam,
    },
    { enabled: canManage },
  );

  const createCoupon = useCreateCoupon();
  const updateCoupon = useUpdateCoupon();
  const deleteCoupon = useDeleteCoupon();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const selectedType = useWatch({ control, name: "type" }) ?? "fixed";

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your current role does not have permission to view this admin section.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const openCreate = () => {
    setEditingCoupon(null);
    reset(DEFAULT_VALUES);
    setFormOpen(true);
  };

  const openEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    reset({
      name: coupon.name,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      max_discount: coupon.max_discount ?? "",
      min_order: Number(coupon.min_order) > 0 ? coupon.min_order : "",
      usage_limit: coupon.usage_limit !== null ? String(coupon.usage_limit) : "",
      expires_at: toDateTimeLocal(coupon.expires_at),
      is_active: coupon.is_active,
    });
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingCoupon(null);
    reset(DEFAULT_VALUES);
  };

  const onSubmit = async (values: CouponFormValues) => {
    const payload: CouponCreatePayload = {
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      type: values.type,
      value: values.value.trim(),
      max_discount:
        values.type === "percent" && values.max_discount.trim() !== ""
          ? values.max_discount.trim()
          : null,
      min_order: values.min_order.trim() || "0.00",
      usage_limit:
        values.usage_limit.trim() === ""
          ? null
          : Number.parseInt(values.usage_limit.trim(), 10),
      expires_at:
        values.expires_at.trim() === ""
          ? null
          : new Date(values.expires_at).toISOString(),
      is_active: values.is_active,
    };

    try {
      if (editingCoupon) {
        await updateCoupon.mutateAsync({
          couponId: editingCoupon.id,
          payload,
        });
        toast.success("Coupon updated.");
      } else {
        await createCoupon.mutateAsync(payload);
        toast.success("Coupon created.");
      }
      closeForm();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not save coupon.",
      );
    }
  };

  const handleToggleActive = async (coupon: Coupon) => {
    try {
      await updateCoupon.mutateAsync({
        couponId: coupon.id,
        payload: { is_active: !coupon.is_active },
      });
      toast.success("Coupon updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not save coupon.",
      );
    }
  };

  const handleDelete = async (couponId: number) => {
    try {
      await deleteCoupon.mutateAsync(couponId);
      setConfirmDeleteId(null);
      if (page > 1 && (couponsQuery.data?.items.length ?? 0) <= 1) {
        setPage((current) => Math.max(1, current - 1));
      }
      toast.success("Coupon deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not delete coupon.",
      );
    }
  };

  const saving = createCoupon.isPending || updateCoupon.isPending;
  const data = couponsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Coupons</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage fixed or percentage discount coupons.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          New coupon
        </Button>
      </div>

      <AdminModal
        open={formOpen}
        onClose={closeForm}
        title={editingCoupon ? "Edit coupon" : "Create coupon"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="coupon-name">Coupon name</Label>
              <Input
                id="coupon-name"
                placeholder="Eid Tech Sale"
                disabled={saving}
                {...register("name")}
              />
              {errors.name?.message ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-code">Coupon code</Label>
              <Input
                id="coupon-code"
                placeholder="EID2026"
                disabled={saving}
                {...register("code")}
              />
              {errors.code?.message ? (
                <p className="text-xs text-destructive">{errors.code.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-type">Discount type</Label>
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    items={COUPON_TYPE_ITEMS}
                    disabled={saving}
                    onValueChange={(value) => {
                      if (value === "fixed" || value === "percent") {
                        field.onChange(value);
                      }
                    }}
                  >
                    <SelectTrigger id="coupon-type" className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fixed">
                        Fixed amount (BDT)
                      </SelectItem>
                      <SelectItem value="percent">
                        Percentage (%)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-value">
                {selectedType === "percent"
                  ? "Discount percentage (%)"
                  : "Discount amount (BDT)"}
              </Label>
              <Input
                id="coupon-value"
                type="text"
                inputMode="decimal"
                placeholder={selectedType === "percent" ? "15" : "500.00"}
                disabled={saving}
                {...register("value")}
              />
              {errors.value?.message ? (
                <p className="text-xs text-destructive">{errors.value.message}</p>
              ) : null}
            </div>

            {selectedType === "percent" ? (
              <div className="space-y-1.5">
                <Label htmlFor="coupon-max-discount">
                  Max discount (BDT, optional)
                </Label>
                <Input
                  id="coupon-max-discount"
                  type="text"
                  inputMode="decimal"
                  disabled={saving}
                  {...register("max_discount")}
                />
                <p className="text-xs text-muted-foreground">
                  Optional cap for percentage discounts (leave blank for no cap).
                </p>
                {errors.max_discount?.message ? (
                  <p className="text-xs text-destructive">
                    {errors.max_discount.message}
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="coupon-min-order">Minimum order (BDT, optional)</Label>
              <Input
                id="coupon-min-order"
                type="text"
                inputMode="decimal"
                placeholder="No minimum (e.g. 3000.00)"
                disabled={saving}
                {...register("min_order")}
              />
              <p className="text-xs text-muted-foreground">
                Leave blank for no minimum order; otherwise cart total after product offers must reach this amount.
              </p>
              {errors.min_order?.message ? (
                <p className="text-xs text-destructive">{errors.min_order.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-usage-limit">
                Usage limit (optional)
              </Label>
              <Input
                id="coupon-usage-limit"
                type="text"
                inputMode="numeric"
                disabled={saving}
                {...register("usage_limit")}
              />
              {errors.usage_limit?.message ? (
                <p className="text-xs text-destructive">
                  {errors.usage_limit.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-expires-at">
                Expires at (optional)
              </Label>
              <Input
                id="coupon-expires-at"
                type="datetime-local"
                disabled={saving}
                {...register("expires_at")}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="coupon-is-active"
              type="checkbox"
              className="size-4 accent-primary"
              disabled={saving}
              {...register("is_active")}
            />
            <Label htmlFor="coupon-is-active">Active</Label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save coupon"}
            </Button>
            <Button type="button" variant="outline" onClick={closeForm}>
              Cancel
            </Button>
          </div>
        </form>
      </AdminModal>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setSearch(searchInput.trim());
            }}
          >
            <div className="min-w-52 flex-1 space-y-1.5">
              <Label htmlFor="coupon-search">Search coupons</Label>
              <Input
                id="coupon-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by name or code"
              />
            </div>

            <div className="w-40 space-y-1.5">
              <Label htmlFor="coupon-status-filter">
                Status
              </Label>
              <Select
                value={activeFilter}
                items={STATUS_FILTER_ITEMS}
                onValueChange={(value) => {
                  if (value === "all" || value === "active" || value === "inactive") {
                    setPage(1);
                    setActiveFilter(value);
                  }
                }}
              >
                <SelectTrigger id="coupon-status-filter" className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">
                    Inactive
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" variant="outline">
              Apply
            </Button>
          </form>

          {data ? (
            <AdminTableSummaryBar
              total={data.total}
              page={data.page}
              pageSize={pageSize}
              itemLabel="coupons"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          ) : null}

          {couponsQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : couponsQuery.isError ? (
            <div role="alert" className="space-y-2 py-4">
              <p className="text-sm text-destructive">
                Could not load coupons. Please try again.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => couponsQuery.refetch()}
              >
                Try again
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-medium">No coupons found</p>
              <p className="text-sm text-muted-foreground">
                Create your first coupon or adjust your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Code / Name</th>
                    <th className="py-2 pr-4">Discount</th>
                    <th className="py-2 pr-4">Min Order</th>
                    <th className="py-2 pr-4">Usage</th>
                    <th className="py-2 pr-4">Expires</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((coupon) => (
                    <tr key={coupon.id}>
                      <td className="py-3 pr-4">
                        <div className="font-mono font-semibold">{coupon.code}</div>
                        <div className="text-xs text-muted-foreground">{coupon.name}</div>
                      </td>
                      <td className="py-3 pr-4">
                        {coupon.type === "percent"
                          ? `${coupon.value}%`
                          : formatMoney(coupon.value)}
                        {coupon.max_discount ? (
                          <div className="text-xs text-muted-foreground">
                            Max {formatMoney(coupon.max_discount)}
                          </div>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4">{formatMoney(coupon.min_order)}</td>
                      <td className="py-3 pr-4">
                        {coupon.usage_limit !== null
                          ? `${coupon.usage_count} / ${coupon.usage_limit}`
                          : `${coupon.usage_count} used`}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {formatExpiry(coupon.expires_at)}
                      </td>
                      <td className="py-3 pr-4">
                        {isCouponExpired(coupon.expires_at, couponsQuery.dataUpdatedAt) ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : (
                          <Badge variant={coupon.is_active ? "default" : "secondary"}>
                            {coupon.is_active ? "Active" : "Inactive"}
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {confirmDeleteId === coupon.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-destructive">
                              Delete this coupon?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={deleteCoupon.isPending}
                              onClick={() => handleDelete(coupon.id)}
                            >
                              Confirm delete
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(coupon)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={updateCoupon.isPending}
                              onClick={() => handleToggleActive(coupon)}
                            >
                              {coupon.is_active ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(coupon.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && data.total > 0 ? (
            <AdminTablePagination
              page={data.page}
              totalPages={totalPages}
              onPageChange={setPage}
              ariaLabel="Coupons pagination"
            />
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
