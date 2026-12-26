"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AdminOrderEditForm } from "@/Components/Admin-Orders/AdminOrderEditForm";
import { AdminOrderInvoice } from "@/Components/Admin-Orders/AdminOrderInvoice";
import { AdminOrderNotesSection } from "@/Components/Admin-Orders/AdminOrderNotesSection";
import { AdminOrderReturnSection } from "@/Components/Admin-Orders/AdminOrderReturnSection";
import { AdminOrderStatusActions } from "@/Components/Admin-Orders/AdminOrderStatusActions";
import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { AdminOrderDetailSkeleton } from "@/Components/Admin-Orders/AdminOrdersSkeleton";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { ApiError } from "@/lib/api/client";
import { useAdminOrderDetail, useDeleteAdminOrder } from "@/lib/hooks/api/adminOrders";
import { en } from "@/lib/i18n/en";
import {
  buildVariantLabel,
  buildWhatsAppUrl,
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import { getDiscountBreakdown } from "@/lib/store/cartValidation";

const copy = en.adminOrders;
const detailCopy = copy.detail;

interface AdminOrderDetailComponentProps {
  orderId: number;
  role: string;
  permissions: string[];
}

function attributesToOptions(attributes: Record<string, unknown>): Record<string, string> {
  const options: Record<string, string> = {};
  for (const [key, value] of Object.entries(attributes)) {
    if (value !== null && value !== undefined && String(value).trim()) {
      options[key] = String(value);
    }
  }
  return options;
}

function TextRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 text-sm">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="break-words">{children}</dd>
    </div>
  );
}

export function AdminOrderDetailComponent({
  orderId,
  role,
  permissions,
}: AdminOrderDetailComponentProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const canView = permissions.includes("order:view");
  const canEdit = permissions.includes("order:edit");
  const canRecordReturn = permissions.includes("order:record_return");
  const canApproveRestock = permissions.includes("inventory:approve_restock");
  const canDelete = permissions.includes("order:delete");

  const orderQuery = useAdminOrderDetail(orderId, { enabled: canView });
  const deleteOrder = useDeleteAdminOrder();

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

  if (orderQuery.isPending) {
    return <AdminOrderDetailSkeleton />;
  }

  if (orderQuery.isError || !orderQuery.data) {
    const message =
      orderQuery.error instanceof ApiError ? orderQuery.error.detail : copy.detailLoadError;
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">{copy.detailLoadError}</h1>
        <p className="text-sm text-muted-foreground">{message || copy.loadErrorDescription}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              void queryClient.invalidateQueries({ queryKey: ["admin-orders"] })
            }
          >
            {copy.retry}
          </Button>
          <Link href="/admin/orders" className={buttonVariants({ variant: "ghost" })}>
            {detailCopy.backToList}
          </Link>
        </div>
      </section>
    );
  }

  const order = orderQuery.data;

  const handleDelete = async () => {
    setDeleteError(null);
    try {
      await deleteOrder.mutateAsync(order.id);
      router.push("/admin/orders");
    } catch (caught) {
      setDeleteError(caught instanceof ApiError ? caught.detail : detailCopy.deleteError);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 print:hidden sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Link
            href="/admin/orders"
            className="text-sm text-muted-foreground hover:text-foreground hover:underline"
          >
            ← {detailCopy.backToList}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight sm:text-3xl">
              {order.order_number}
            </h1>
            <AdminOrderStatusBadge status={order.status} />
          </div>
          <p className="text-sm text-muted-foreground">
            {copy.created}: {formatDhakaDateTime(order.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => window.print()}>
            {detailCopy.printInvoice}
          </Button>
          {canDelete ? (
            confirmingDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">{detailCopy.deleteConfirm}</span>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={deleteOrder.isPending}
                  onClick={() => void handleDelete()}
                >
                  {deleteOrder.isPending ? detailCopy.deleting : detailCopy.deleteOrder}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmingDelete(false);
                    setDeleteError(null);
                  }}
                >
                  {copy.customOrder.cancel}
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmingDelete(true)}
              >
                {detailCopy.deleteOrder}
              </Button>
            )
          ) : null}
        </div>
      </div>

      {deleteError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive print:hidden"
        >
          {deleteError}
        </p>
      ) : null}

      {order.cancel_requested &&
      order.status !== "Cancelled" &&
      order.status !== "Fake" ? (
        <div
          role="alert"
          className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive print:hidden"
        >
          <p className="font-medium">{detailCopy.cancelRequestBannerTitle}</p>
          {order.cancel_request_note ? (
            <p className="mt-1 whitespace-pre-wrap text-foreground">
              {order.cancel_request_note}
            </p>
          ) : null}
        </div>
      ) : null}

      {order.duplicate_of_order_number ? (
        <p
          role="status"
          className="rounded-md border border-amber-500/40 bg-amber-500/10 p-3 text-sm print:hidden"
        >
          {detailCopy.duplicateWarning(order.duplicate_of_order_number)}
          {order.duplicate_of_id ? (
            <>
              {" "}
              <Link
                href={`/admin/orders/${order.duplicate_of_id}`}
                className="font-medium text-primary hover:underline"
              >
                {order.duplicate_of_order_number}
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>{detailCopy.itemsHeading}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        {detailCopy.item}
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        {detailCopy.sku}
                      </th>
                      <th scope="col" className="py-2 pr-3 text-right font-medium">
                        {detailCopy.unitPrice}
                      </th>
                      <th scope="col" className="py-2 pr-3 text-right font-medium">
                        {detailCopy.qty}
                      </th>
                      <th scope="col" className="py-2 text-right font-medium">
                        {detailCopy.lineTotal}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {order.items.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3 pr-3">
                          <p className="font-medium">{item.name}</p>
                          {Object.keys(item.attributes).length > 0 ? (
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {buildVariantLabel(attributesToOptions(item.attributes), item.sku)}
                            </p>
                          ) : null}
                        </td>
                        <td className="py-3 pr-3 font-mono text-xs">{item.sku}</td>
                        <td className="py-3 pr-3 text-right tabular-nums">
                          {formatBdt(item.price)}
                        </td>
                        <td className="py-3 pr-3 text-right tabular-nums">{item.qty}</td>
                        <td className="py-3 text-right font-medium tabular-nums">
                          {formatBdt(item.line_total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>{detailCopy.billingHeading}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="ml-auto max-w-sm space-y-2 text-sm">
                {(() => {
                  const breakdown = getDiscountBreakdown(
                    order.discount,
                    order.coupon_discount,
                  );
                  return (
                    <>
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{detailCopy.subtotal}</dt>
                        <dd className="tabular-nums">{formatBdt(order.subtotal)}</dd>
                      </div>
                      {breakdown.couponDiscountPaisa > 0 ? (
                        <>
                          {breakdown.offerDiscountPaisa > 0 ? (
                            <div className="flex justify-between gap-4">
                              <dt className="text-muted-foreground">
                                {detailCopy.offerDiscount}
                              </dt>
                              <dd className="tabular-nums">
                                −{formatBdt(breakdown.offerDiscount)}
                              </dd>
                            </div>
                          ) : null}
                          <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                            <dt>
                              {detailCopy.couponDiscount}
                              {order.coupon_code ? ` (${order.coupon_code})` : ""}
                            </dt>
                            <dd className="tabular-nums">
                              −{formatBdt(breakdown.couponDiscount)}
                            </dd>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted-foreground">{detailCopy.discount}</dt>
                          <dd className="tabular-nums">{formatBdt(order.discount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">{detailCopy.delivery}</dt>
                        <dd className="tabular-nums">{formatBdt(order.delivery_charge)}</dd>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
                        <dt>{detailCopy.total}</dt>
                        <dd className="tabular-nums">{formatBdt(order.total)}</dd>
                      </div>
                    </>
                  );
                })()}
              </dl>
              <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <TextRow label={detailCopy.paymentMethod}>{detailCopy.cod}</TextRow>
                <TextRow label={detailCopy.deliveryReason}>
                  {detailCopy.deliveryReasons[order.delivery_reason]}
                </TextRow>
              </dl>
            </CardContent>
          </Card>

          <AdminOrderStatusActions order={order} />

          {canEdit ? (
            <AdminOrderEditForm
              key={`${order.id}-${order.updated_at}`}
              order={order}
              role={role}
            />
          ) : null}

          <AdminOrderNotesSection order={order} canAddNote={canEdit} />

          <AdminOrderReturnSection
            order={order}
            canRecordReturn={canRecordReturn}
            canApproveRestock={canApproveRestock}
          />
        </div>

        <div className="space-y-6">
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>{detailCopy.customerInfo}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <TextRow label={copy.customOrder.nameLabel}>{order.name}</TextRow>
                <TextRow label={copy.phone}>
                  <span className="flex flex-wrap items-center gap-2">
                    <span>{order.phone}</span>
                    <a
                      href={`tel:${order.phone}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {detailCopy.call}
                    </a>
                    <a
                      href={buildWhatsAppUrl(order.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      {detailCopy.whatsapp}
                    </a>
                  </span>
                </TextRow>
                <TextRow label={copy.customOrder.districtLabel}>{order.district}</TextRow>
                <TextRow label={copy.customOrder.thanaLabel}>{order.thana}</TextRow>
                <TextRow label={copy.customOrder.addressLabel}>{order.address}</TextRow>
                {order.note ? (
                  <TextRow label={copy.customOrder.noteLabel}>{order.note}</TextRow>
                ) : null}
                {order.offers_opt_in ? (
                  <TextRow label={detailCopy.offersOptIn}>
                    {copy.customOrder.offersOptInLabel}
                  </TextRow>
                ) : null}
                <TextRow label={detailCopy.ipAddress}>{order.ip ?? "—"}</TextRow>
                <TextRow label={detailCopy.userAgent}>{order.user_agent ?? "—"}</TextRow>
              </dl>
            </CardContent>
          </Card>

          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>{detailCopy.timelineHeading}</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">{detailCopy.timelineEmpty}</p>
              ) : (
                <ol className="space-y-4">
                  {[...order.timeline].reverse().map((entry) => (
                    <li key={entry.id} className="border-l-2 border-border pl-3 text-sm">
                      <p className="font-medium">
                        {entry.from_status
                          ? `${entry.from_status} → ${entry.to_status}`
                          : entry.to_status}
                      </p>
                      {entry.note ? (
                        <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                          {entry.note}
                        </p>
                      ) : null}
                      <p className="mt-1 text-xs text-muted-foreground">
                        {entry.admin_name ?? "System"} · {formatDhakaDateTime(entry.created_at)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <AdminOrderInvoice order={order} />
    </section>
  );
}
