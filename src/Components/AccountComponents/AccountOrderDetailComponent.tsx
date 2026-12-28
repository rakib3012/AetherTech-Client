"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AccountOrderDetailSkeleton } from "@/Components/AccountComponents/AccountSkeleton";
import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useGetMyOrderDetail } from "@/lib/hooks/api/account/getMyOrderDetail";
import { useRequestOrderCancel } from "@/lib/hooks/api/account/requestOrderCancel";
import {
  buildVariantLabel,
  formatBdt,
  formatDhakaDateTime,
} from "@/lib/orders/adminOrderState";
import { getDiscountBreakdown } from "@/lib/store/cartValidation";
import {
  orderCancelRequestSchema,
  type OrderCancelRequestFormValues,
} from "@/lib/validation/accountSchemas";

interface AccountOrderDetailComponentProps {
  orderNumber: string;
}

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

const DELIVERY_REASON_LABELS: Record<string, string> = {
  zone_rate: "Standard area rate",
  product_rate: "Product delivery rate",
  free: "Free delivery",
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

export function AccountOrderDetailComponent({
  orderNumber,
}: AccountOrderDetailComponentProps) {
  const [cancelError, setCancelError] = useState<string | null>(null);
  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useGetMyOrderDetail(orderNumber, { retry: false });
  const { mutateAsync: requestCancel, isPending: isRequestingCancel } =
    useRequestOrderCancel();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OrderCancelRequestFormValues>({
    resolver: zodResolver(orderCancelRequestSchema),
    defaultValues: { reason: "" },
  });

  if (isLoading) {
    return <AccountOrderDetailSkeleton />;
  }

  if (error instanceof ApiError && error.status === 401) {
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center"
      >
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Session expired
        </h1>
        <p className="text-sm text-muted-foreground">
          Your session has expired. Please sign in again to view this order.
        </p>
        <Link
          href={`/login?next=/account/orders/${encodeURIComponent(orderNumber)}`}
          className={buttonVariants({ size: "sm" })}
        >
          Sign in again
        </Link>
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Order not found
        </h1>
        <p className="text-sm text-muted-foreground">
          We could not find this order in your account. Guest orders are not
          linked to accounts.
        </p>
        <Link href="/account" className={buttonVariants({ size: "sm" })}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to my account
        </Link>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div
        role="alert"
        className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center"
      >
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          Something went wrong
        </h1>
        <p className="text-sm text-muted-foreground">
          Could not load this order. Please try again.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button type="button" onClick={() => void refetch()}>
            Try again
          </Button>
          <Link
            href="/account"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to my account
          </Link>
        </div>
      </div>
    );
  }

  const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.status;
  const deliveryReasonLabel =
    DELIVERY_REASON_LABELS[order.delivery_reason] ?? order.delivery_reason;
  const discountBreakdown = getDiscountBreakdown(
    order.discount,
    order.coupon_discount,
  );

  const onSubmitCancel = async (values: OrderCancelRequestFormValues) => {
    setCancelError(null);
    const trimmedReason = values.reason.trim();
    try {
      const response = await requestCancel({
        orderNumber: order.order_number,
        payload: trimmedReason ? { reason: trimmedReason } : {},
      });
      reset({ reason: "" });
      toast.success(response.message || "Cancellation request submitted.");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.detail ||
            "Could not submit your cancellation request. Please try again."
          : "Could not submit your cancellation request. Please try again.";
      setCancelError(message);
      toast.error(message);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 py-8">
      <div>
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Back to my account
        </Link>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {order.order_number}
          </h1>
          <p className="text-sm text-muted-foreground">
            Placed on {formatDhakaDateTime(order.created_at)}
          </p>
        </div>
        <Badge variant={getOrderStatusVariant(order.status)}>
          {statusLabel}
        </Badge>
      </header>

      {order.cancel_requested ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-border bg-secondary/50 px-4 py-3 text-sm"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-0.5">
            <p className="font-medium text-foreground">
              Cancellation requested
            </p>
            <p className="text-muted-foreground">
              We have received your cancellation request and our team will
              review it shortly.
            </p>
          </div>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Item</th>
                  <th className="px-3 py-2 text-right font-medium">
                    Unit price
                  </th>
                  <th className="px-3 py-2 text-right font-medium">Qty</th>
                  <th className="py-2 pl-3 text-right font-medium">
                    Line total
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {buildVariantLabel(item.attributes, item.sku)}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground">
                      {formatBdt(item.price)}
                    </td>
                    <td className="px-3 py-3 text-right whitespace-nowrap text-muted-foreground">
                      {item.qty}
                    </td>
                    <td className="py-3 pl-3 text-right font-medium whitespace-nowrap text-foreground">
                      {formatBdt(item.line_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Delivery details</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Recipient</span>
              <span className="text-right font-medium text-foreground">
                {order.name}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Phone</span>
              <span className="text-right text-foreground">{order.phone}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">District / Thana</span>
              <span className="text-right text-foreground">
                {order.district}, {order.thana}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Address</span>
              <span className="text-right text-foreground">{order.address}</span>
            </div>
            {order.note ? (
              <div className="flex justify-between gap-4 border-t border-border pt-2">
                <span className="text-muted-foreground">Delivery note</span>
                <span className="text-right text-foreground">{order.note}</span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order summary</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-foreground">{formatBdt(order.subtotal)}</span>
            </div>
            {discountBreakdown.couponDiscountPaisa > 0 ? (
              <>
                {discountBreakdown.offerDiscountPaisa > 0 ? (
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">Offer discount</span>
                    <span className="text-foreground">
                      −{formatBdt(discountBreakdown.offerDiscount)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                  <span>
                    Coupon discount
                    {order.coupon_code ? ` (${order.coupon_code})` : ""}
                  </span>
                  <span>−{formatBdt(discountBreakdown.couponDiscount)}</span>
                </div>
              </>
            ) : Number(order.discount) > 0 ? (
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Discount</span>
                <span className="text-foreground">
                  −{formatBdt(order.discount)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                Delivery charge ({deliveryReasonLabel})
              </span>
              <span className="text-foreground">
                {formatBdt(order.delivery_charge)}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
              <span className="text-foreground">Total</span>
              <span className="text-foreground">{formatBdt(order.total)}</span>
            </div>
            <div className="flex justify-between gap-4 pt-1 text-xs text-muted-foreground">
              <span>Payment method</span>
              <span>Cash on Delivery</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Order timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {order.timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No status updates yet.
            </p>
          ) : (
            <ol className="flex flex-col gap-3">
              {order.timeline.map((entry) => {
                const toLabel =
                  ORDER_STATUS_LABELS[entry.to_status] ?? entry.to_status;
                const fromLabel = entry.from_status
                  ? (ORDER_STATUS_LABELS[entry.from_status] ??
                    entry.from_status)
                  : null;

                return (
                  <li
                    key={entry.id}
                    className="flex items-start gap-3 border-l-2 border-border pl-4 text-sm"
                  >
                    <Clock
                      size={16}
                      className="mt-0.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-0.5">
                      <p className="font-medium text-foreground">
                        {fromLabel ? `${fromLabel} → ${toLabel}` : toLabel}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDhakaDateTime(entry.created_at)}
                      </p>
                      {entry.note ? (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {entry.note}
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </CardContent>
      </Card>

      {order.can_request_cancel ? (
        <Card>
          <CardHeader>
            <CardTitle>Cancellation request</CardTitle>
            <CardDescription>
              Need to cancel this order? Send a request and our team will review
              it.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleSubmit(onSubmitCancel)}
              className="flex flex-col gap-4"
              noValidate
            >
              {cancelError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle
                    size={18}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{cancelError}</span>
                </div>
              ) : null}

              <div className="flex flex-col gap-2">
                <Label htmlFor="order-cancel-reason">
                  Reason for cancellation (optional)
                </Label>
                <textarea
                  id="order-cancel-reason"
                  rows={3}
                  placeholder="Let us know why you would like to cancel"
                  aria-invalid={Boolean(errors.reason)}
                  disabled={isRequestingCancel}
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive"
                  {...register("reason")}
                />
                {errors.reason?.message ? (
                  <p className="text-sm text-destructive">
                    {errors.reason.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                variant="destructive"
                disabled={isRequestingCancel}
                className="w-full sm:w-fit"
              >
                {isRequestingCancel
                  ? "Sending request..."
                  : "Request cancellation"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
