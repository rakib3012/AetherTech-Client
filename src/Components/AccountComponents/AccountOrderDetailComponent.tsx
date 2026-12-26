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
import { en } from "@/lib/i18n/en";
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
          {en.account.orderDetail.sessionExpiredTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {en.account.orderDetail.sessionExpiredDescription}
        </p>
        <Link
          href={`/login?next=/account/orders/${encodeURIComponent(orderNumber)}`}
          className={buttonVariants({ size: "sm" })}
        >
          {en.account.orderDetail.signInAgain}
        </Link>
      </div>
    );
  }

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-semibold text-foreground">
          {en.account.orderDetail.notFoundTitle}
        </h1>
        <p className="text-sm text-muted-foreground">
          {en.account.orderDetail.notFoundDescription}
        </p>
        <Link href="/account" className={buttonVariants({ size: "sm" })}>
          <ArrowLeft size={16} aria-hidden="true" />
          {en.account.orderDetail.backToAccount}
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
          {en.common.somethingWentWrong}
        </h1>
        <p className="text-sm text-muted-foreground">
          {en.account.orderDetail.loadError}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button type="button" onClick={() => void refetch()}>
            {en.common.retry}
          </Button>
          <Link
            href="/account"
            className={buttonVariants({ variant: "outline" })}
          >
            {en.account.orderDetail.backToAccount}
          </Link>
        </div>
      </div>
    );
  }

  const statusLabel =
    en.account.orders.statusLabels[order.status] ?? order.status;
  const deliveryReasonLabel =
    en.account.orderDetail.deliveryReasons[order.delivery_reason] ??
    order.delivery_reason;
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
      toast.success(response.message || en.account.orderDetail.cancelSuccess);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.detail || en.account.orderDetail.cancelError
          : en.account.orderDetail.cancelError;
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
          {en.account.orderDetail.backToAccount}
        </Link>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {order.order_number}
          </h1>
          <p className="text-sm text-muted-foreground">
            {en.account.orderDetail.placedOn}{" "}
            {formatDhakaDateTime(order.created_at)}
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
              {en.account.orderDetail.cancelRequestedNoticeTitle}
            </p>
            <p className="text-muted-foreground">
              {en.account.orderDetail.cancelRequestedNoticeBody}
            </p>
          </div>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{en.account.orderDetail.itemsHeading}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">
                    {en.account.orderDetail.item}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {en.account.orderDetail.unitPrice}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {en.account.orderDetail.qty}
                  </th>
                  <th className="py-2 pl-3 text-right font-medium">
                    {en.account.orderDetail.lineTotal}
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
            <CardTitle>{en.account.orderDetail.deliveryHeading}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.recipient}
              </span>
              <span className="text-right font-medium text-foreground">
                {order.name}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.phone}
              </span>
              <span className="text-right text-foreground">{order.phone}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.location}
              </span>
              <span className="text-right text-foreground">
                {order.district}, {order.thana}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.address}
              </span>
              <span className="text-right text-foreground">{order.address}</span>
            </div>
            {order.note ? (
              <div className="flex justify-between gap-4 border-t border-border pt-2">
                <span className="text-muted-foreground">
                  {en.account.orderDetail.note}
                </span>
                <span className="text-right text-foreground">{order.note}</span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{en.account.orderDetail.billingHeading}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.subtotal}
              </span>
              <span className="text-foreground">{formatBdt(order.subtotal)}</span>
            </div>
            {discountBreakdown.couponDiscountPaisa > 0 ? (
              <>
                {discountBreakdown.offerDiscountPaisa > 0 ? (
                  <div className="flex justify-between gap-4">
                    <span className="text-muted-foreground">
                      {en.account.orderDetail.offerDiscount}
                    </span>
                    <span className="text-foreground">
                      −{formatBdt(discountBreakdown.offerDiscount)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                  <span>
                    {en.account.orderDetail.couponDiscount}
                    {order.coupon_code ? ` (${order.coupon_code})` : ""}
                  </span>
                  <span>−{formatBdt(discountBreakdown.couponDiscount)}</span>
                </div>
              </>
            ) : Number(order.discount) > 0 ? (
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  {en.account.orderDetail.discount}
                </span>
                <span className="text-foreground">
                  −{formatBdt(order.discount)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">
                {en.account.orderDetail.delivery} ({deliveryReasonLabel})
              </span>
              <span className="text-foreground">
                {formatBdt(order.delivery_charge)}
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-border pt-2 text-base font-semibold">
              <span className="text-foreground">
                {en.account.orderDetail.total}
              </span>
              <span className="text-foreground">{formatBdt(order.total)}</span>
            </div>
            <div className="flex justify-between gap-4 pt-1 text-xs text-muted-foreground">
              <span>{en.account.orderDetail.paymentMethod}</span>
              <span>{en.account.orderDetail.cod}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{en.account.orderDetail.timelineHeading}</CardTitle>
        </CardHeader>
        <CardContent>
          {order.timeline.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {en.account.orderDetail.timelineEmpty}
            </p>
          ) : (
            <ol className="flex flex-col gap-3">
              {order.timeline.map((entry) => {
                const toLabel =
                  en.account.orders.statusLabels[entry.to_status] ??
                  entry.to_status;
                const fromLabel = entry.from_status
                  ? (en.account.orders.statusLabels[entry.from_status] ??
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
            <CardTitle>{en.account.orderDetail.cancelHeading}</CardTitle>
            <CardDescription>
              {en.account.orderDetail.cancelDescription}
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
                  {en.account.orderDetail.cancelReasonLabel}
                </Label>
                <textarea
                  id="order-cancel-reason"
                  rows={3}
                  placeholder={en.account.orderDetail.cancelReasonPlaceholder}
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
                  ? en.account.orderDetail.cancelSubmittingButton
                  : en.account.orderDetail.cancelSubmitButton}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
