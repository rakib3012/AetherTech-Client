"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AdminOrderCallLogSection } from "@/Components/Admin-Orders/AdminOrderCallLogSection";
import { AdminOrderCourierCard } from "@/Components/Admin-Orders/AdminOrderCourierCard";
import {
  AdminOrderDuplicateActionModal,
  type DuplicateActionTarget,
} from "@/Components/Admin-Orders/AdminOrderDuplicateActionModal";
import { AdminOrderEditForm } from "@/Components/Admin-Orders/AdminOrderEditForm";
import { AdminOrderInvoice } from "@/Components/Admin-Orders/AdminOrderInvoice";
import { AdminOrderNotesSection } from "@/Components/Admin-Orders/AdminOrderNotesSection";
import { AdminOrderReturnSection } from "@/Components/Admin-Orders/AdminOrderReturnSection";
import { AdminOrderRiskAndTrustCards } from "@/Components/Admin-Orders/AdminOrderRiskAndTrustCards";
import { AdminOrderStatusActions } from "@/Components/Admin-Orders/AdminOrderStatusActions";
import { AdminOrderStatusBadge } from "@/Components/Admin-Orders/AdminOrderStatusBadge";
import { AdminOrderDetailSkeleton } from "@/Components/Admin-Orders/AdminOrdersSkeleton";
import { AdminModal } from "@/Components/ui/admin-modal";
import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { ApiError } from "@/lib/api/client";
import { useAdminOrderDetail, useDeleteAdminOrder } from "@/lib/hooks/api/adminOrders";
import {
  buildVariantLabel,
  buildWhatsAppUrl,
  canEditCustomerFields,
  canTakeDuplicateQuickAction,
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import { getDiscountBreakdown } from "@/lib/store/cartValidation";

const DELIVERY_REASON_LABELS = {
  zone_rate: "Zone rate",
  product_rate: "Product rate",
  free: "Free delivery",
} as const;

const TIMELINE_EVENT_BADGES = {
  status_change: { label: "Status", variant: "secondary" },
  note: { label: "Note", variant: "outline" },
  call_log: { label: "Call", variant: "default" },
} as const;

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
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [duplicateAction, setDuplicateAction] =
    useState<DuplicateActionTarget | null>(null);

  const canView = permissions.includes("order:view");
  const canUpdateStatus = permissions.includes("order:update_status");
  const canDispatch = permissions.includes("order:dispatch");
  const canEdit = permissions.includes("order:edit");
  const canRecordReturn = permissions.includes("order:record_return");
  const canApproveRestock = permissions.includes("inventory:approve_restock");
  const canDelete = permissions.includes("order:delete");

  const orderQuery = useAdminOrderDetail(orderId, { enabled: canView });
  const deleteOrder = useDeleteAdminOrder();

  if (!canView) {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Orders</h1>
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
      orderQuery.error instanceof ApiError
        ? orderQuery.error.detail
        : "This order could not be loaded. Please try again.";
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">
          This order could not be loaded. Please try again.
        </h1>
        <p className="text-sm text-muted-foreground">{message || "Please try again."}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() =>
              void queryClient.invalidateQueries({ queryKey: ["admin-orders"] })
            }
          >
            Try again
          </Button>
          <Link href="/admin/orders" className={buttonVariants({ variant: "ghost" })}>
            Back to orders
          </Link>
        </div>
      </section>
    );
  }

  const order = orderQuery.data;
  const showDuplicateQuickActions = canTakeDuplicateQuickAction(
    order.status,
    order.duplicate_of_id,
    order.duplicate_of_order_number,
    permissions,
  );
  const linkedDuplicates = order.linked_duplicates ?? [];

  const handleDelete = async () => {
    setDeleteError(null);
    try {
      await deleteOrder.mutateAsync(order.id);
      router.push("/admin/orders");
    } catch (caught) {
      setDeleteError(
        caught instanceof ApiError ? caught.detail : "Could not delete the order.",
      );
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
            ← Back to orders
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-semibold tracking-tight sm:text-3xl">
              {order.order_number}
            </h1>
            <AdminOrderStatusBadge status={order.status} />
            {order.duplicate_of_id != null &&
            order.duplicate_of_order_number ? (
              <Link
                href={`/admin/orders/${order.duplicate_of_id}`}
                className="inline-flex items-center rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-500/20 dark:text-amber-300"
              >
                Duplicate of #{order.duplicate_of_order_number}
              </Link>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            Created: {formatDhakaDateTime(order.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => window.print()}>
            Print invoice
          </Button>
          {canDelete ? (
            confirmingDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  Delete this order? It will be removed from the active order list.
                </span>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={deleteOrder.isPending}
                  onClick={() => void handleDelete()}
                >
                  {deleteOrder.isPending ? "Deleting..." : "Delete order"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setConfirmingDelete(false);
                    setDeleteError(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="destructive"
                onClick={() => setConfirmingDelete(true)}
              >
                Delete order
              </Button>
            )
          ) : null}
        </div>
      </div>

      {showDuplicateQuickActions &&
      order.duplicate_of_id != null &&
      order.duplicate_of_order_number ? (
        <div className="flex flex-col gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-4 print:hidden sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
              Duplicate quick actions
            </p>
            <p className="text-xs text-amber-900/80 dark:text-amber-200/80">
              This order is flagged as a duplicate of{" "}
              <Link
                href={`/admin/orders/${order.duplicate_of_id}`}
                className="font-mono font-medium underline underline-offset-2"
              >
                #{order.duplicate_of_order_number}
              </Link>
              .
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                setDuplicateAction({
                  orderId: order.id,
                  orderNumber: order.order_number,
                  targetOrderId: order.duplicate_of_id!,
                  targetOrderNumber: order.duplicate_of_order_number!,
                  mode: "merge",
                })
              }
            >
              Merge with #{order.duplicate_of_order_number}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() =>
                setDuplicateAction({
                  orderId: order.id,
                  orderNumber: order.order_number,
                  targetOrderId: order.duplicate_of_id!,
                  targetOrderNumber: order.duplicate_of_order_number!,
                  mode: "cancel",
                })
              }
            >
              Cancel duplicate
            </Button>
          </div>
        </div>
      ) : null}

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
          <p className="font-medium">Customer requested cancellation</p>
          {order.cancel_request_note ? (
            <p className="mt-1 whitespace-pre-wrap text-foreground">
              {order.cancel_request_note}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>Items</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                    <tr>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        Item
                      </th>
                      <th scope="col" className="py-2 pr-3 font-medium">
                        SKU
                      </th>
                      <th scope="col" className="py-2 pr-3 text-right font-medium">
                        Unit price
                      </th>
                      <th scope="col" className="py-2 pr-3 text-right font-medium">
                        Qty
                      </th>
                      <th scope="col" className="py-2 text-right font-medium">
                        Line total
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
                <h2>Billing and payment</h2>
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
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="tabular-nums">{formatBdt(order.subtotal)}</dd>
                      </div>
                      {breakdown.couponDiscountPaisa > 0 ? (
                        <>
                          {breakdown.offerDiscountPaisa > 0 ? (
                            <div className="flex justify-between gap-4">
                              <dt className="text-muted-foreground">
                                Offer discount
                              </dt>
                              <dd className="tabular-nums">
                                −{formatBdt(breakdown.offerDiscount)}
                              </dd>
                            </div>
                          ) : null}
                          <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                            <dt>
                              Coupon discount
                              {order.coupon_code ? ` (${order.coupon_code})` : ""}
                            </dt>
                            <dd className="tabular-nums">
                              −{formatBdt(breakdown.couponDiscount)}
                            </dd>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between gap-4">
                          <dt className="text-muted-foreground">Discount</dt>
                          <dd className="tabular-nums">{formatBdt(order.discount)}</dd>
                        </div>
                      )}
                      <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Delivery charge</dt>
                        <dd className="tabular-nums">{formatBdt(order.delivery_charge)}</dd>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
                        <dt>Total</dt>
                        <dd className="tabular-nums">{formatBdt(order.total)}</dd>
                      </div>
                    </>
                  );
                })()}
              </dl>
              <dl className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2">
                <TextRow label="Payment method">Cash on Delivery</TextRow>
                <TextRow label="Delivery charge source">
                  {DELIVERY_REASON_LABELS[order.delivery_reason]}
                </TextRow>
              </dl>
            </CardContent>
          </Card>

          <AdminOrderStatusActions
            order={order}
            canUpdateStatus={canUpdateStatus}
          />

          <AdminOrderCallLogSection
            orderId={order.id}
            callLogs={order.call_logs ?? []}
            canLogCall={canUpdateStatus}
            requiresCallLog={order.confirm_requires_call_log}
          />

          <AdminOrderNotesSection order={order} canAddNote={canEdit} />

          <AdminOrderReturnSection
            order={order}
            canRecordReturn={canRecordReturn}
            canApproveRestock={canApproveRestock}
          />
        </div>

        <div className="space-y-6">
          <Card className="print:hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="text-lg">
                <h2>Customer information</h2>
              </CardTitle>
              {canEdit ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditModalOpen(true)}
                >
                  Edit order
                </Button>
              ) : null}
            </CardHeader>
            <CardContent>
              <dl className="space-y-3">
                <TextRow label="Customer name">{order.name}</TextRow>
                <TextRow label="Phone">
                  <span className="flex flex-wrap items-center gap-2">
                    <span>{order.phone}</span>
                    <a
                      href={`tel:${order.phone}`}
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Call
                    </a>
                    <a
                      href={buildWhatsAppUrl(order.phone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      WhatsApp
                    </a>
                  </span>
                </TextRow>
                <TextRow label="District">{order.district}</TextRow>
                <TextRow label="Thana / Upazila">{order.thana}</TextRow>
                <TextRow label="Full address">{order.address}</TextRow>
                {order.note ? (
                  <TextRow label="Delivery note (optional)">{order.note}</TextRow>
                ) : null}
                {order.offers_opt_in ? (
                  <TextRow label="Offers opt-in">
                    Customer opted in for offers
                  </TextRow>
                ) : null}
              </dl>

              <details className="mt-4 border-t border-border pt-3">
                <summary className="cursor-pointer select-none text-xs font-medium text-muted-foreground hover:text-foreground">
                  Technical details
                </summary>
                <dl className="mt-3 space-y-2.5">
                  <TextRow label="IP address">{order.ip ?? "—"}</TextRow>
                  <TextRow label="User agent">{order.user_agent ?? "—"}</TextRow>
                </dl>
              </details>
            </CardContent>
          </Card>

          <AdminOrderRiskAndTrustCards
            riskAssessment={order.risk_assessment}
            deliveryTrust={order.delivery_trust}
          />

          {linkedDuplicates.length > 0 ? (
            <Card className="print:hidden">
              <CardHeader>
                <CardTitle className="text-lg">
                  <h2>Linked duplicate orders</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {linkedDuplicates.map((dup) => (
                    <li
                      key={dup.id}
                      className="flex flex-col gap-1.5 rounded-md border border-border p-3 text-sm"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Link
                          href={`/admin/orders/${dup.id}`}
                          className="font-mono font-semibold text-primary hover:underline"
                        >
                          {dup.order_number}
                        </Link>
                        <AdminOrderStatusBadge status={dup.status} />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground tabular-nums">
                          {formatBdt(dup.total)}
                        </span>
                        <span>{formatDhakaDateTime(dup.created_at)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ) : null}

          <AdminOrderCourierCard order={order} canDispatch={canDispatch} />

          <Card className="print:hidden">
            <CardHeader>
              <CardTitle className="text-lg">
                <h2>Timeline</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {order.timeline.length === 0 ? (
                <p className="text-sm text-muted-foreground">No activity recorded yet.</p>
              ) : (
                <ol className="space-y-4">
                  {[...order.timeline].reverse().map((entry) => {
                    const badgeConfig = TIMELINE_EVENT_BADGES[entry.event_type];
                    return (
                      <li
                        key={`${entry.event_type}-${entry.id}`}
                        className="border-l-2 border-border pl-3 text-sm"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={badgeConfig.variant}>{badgeConfig.label}</Badge>
                          <p className="font-medium">{entry.summary}</p>
                        </div>
                        {entry.detail ? (
                          <p className="mt-1 whitespace-pre-wrap text-muted-foreground">
                            {entry.detail}
                          </p>
                        ) : null}
                        <p className="mt-1 text-xs text-muted-foreground">
                          {entry.actor_name ?? entry.admin_name ?? "System"} ·{" "}
                          {formatDhakaDateTime(entry.created_at)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <AdminOrderInvoice order={order} />

      {canEdit ? (
        <AdminModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          title="Edit order"
          description={
            canEditCustomerFields(role)
              ? "Name, phone, district, thana, address and note can be edited."
              : "Operators can edit only the delivery address and note."
          }
          maxWidthClassName="max-w-xl"
        >
          <AdminOrderEditForm
            key={`${order.id}-${order.updated_at}`}
            order={order}
            role={role}
            embedded
            onCancel={() => setEditModalOpen(false)}
            onSaved={() => setEditModalOpen(false)}
          />
        </AdminModal>
      ) : null}

      <AdminOrderDuplicateActionModal
        target={duplicateAction}
        onClose={() => setDuplicateAction(null)}
      />
    </section>
  );
}
