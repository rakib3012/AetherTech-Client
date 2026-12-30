"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  Headphones,
  MessageCircle,
  Package,
  Phone,
  Search,
  Truck,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useTrackOrder } from "@/lib/hooks/api/order/useTrackOrder";
import type { OrderTrackingStep } from "@/lib/types/orderTypes";
import type { PublicSettings } from "@/lib/types/settingsTypes";
import { cn } from "@/lib/utils";
import {
  getBdPhoneValidationError,
  normalizeBdPhoneInput,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";
import {
  trackOrderSchema,
  type TrackOrderFormValues,
} from "@/lib/validation/trackOrderSchema";

interface TrackOrderComponentProps {
  initialOrderNumber?: string;
  publicSettings?: PublicSettings | null;
}

const DHAKA_DATE_TIME_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

function formatTimestamp(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return DHAKA_DATE_TIME_FORMATTER.format(parsed);
}

function getStatusBadgeClassName(status: string): string {
  switch (status.toLowerCase()) {
    case "delivered":
      return "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300";
    case "cancelled":
    case "returned":
      return "border-destructive/30 bg-destructive/10 text-destructive";
    case "hold":
      return "border-amber-600/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:text-amber-300";
    default:
      return "border-primary/30 bg-primary/10 text-primary";
  }
}

function getTimelineStepLabelClassName(step: OrderTrackingStep): string {
  if (step.current && (step.key === "cancelled" || step.key === "returned")) {
    return "text-destructive";
  }
  if (step.current && step.key === "hold") {
    return "text-amber-800 dark:text-amber-300";
  }
  if (step.completed || step.current) {
    return "text-foreground";
  }
  return "text-muted-foreground";
}

function buildWhatsAppSupportHref(
  rawNumber: string,
  orderNumber: string,
): string | null {
  const digits = rawNumber.replace(/\D/g, "");
  if (!digits) return null;
  const normalized =
    digits.length === 11 && digits.startsWith("01") ? `88${digits}` : digits;
  const text = `Hi AetherTech support, I need help with my order ${orderNumber}.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

function TimelineStepIcon({ step }: { step: OrderTrackingStep }) {
  if (step.current && (step.key === "cancelled" || step.key === "returned")) {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
        <XCircle className="size-4" aria-hidden="true" />
      </span>
    );
  }
  if (step.current && step.key === "hold") {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-amber-600/40 bg-amber-500/10 text-amber-700 dark:text-amber-300">
        <AlertCircle className="size-4" aria-hidden="true" />
      </span>
    );
  }
  if (step.completed) {
    return (
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full border",
          step.current
            ? "border-primary bg-primary text-primary-foreground shadow-xs"
            : "border-emerald-600/40 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/40 dark:text-emerald-300",
        )}
      >
        <CheckCircle2 className="size-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-muted/40 text-muted-foreground">
      <Circle className="size-3.5" aria-hidden="true" />
    </span>
  );
}

export function TrackOrderComponent({
  initialOrderNumber = "",
  publicSettings = null,
}: TrackOrderComponentProps) {
  const trackOrder = useTrackOrder();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedTrackingCode, setCopiedTrackingCode] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<TrackOrderFormValues>({
    resolver: zodResolver(trackOrderSchema),
    defaultValues: {
      order_number: initialOrderNumber,
      phone: "",
    },
  });

  const phoneValue = useWatch({ control, name: "phone" }) ?? "";
  const phoneLiveError =
    phoneValue.length > 0 ? getBdPhoneValidationError(phoneValue) : null;
  const phoneError = errors.phone?.message ?? phoneLiveError;
  const phoneField = register("phone");

  const isPending = trackOrder.isPending;
  const order = trackOrder.data ?? null;

  const onSubmit = async (values: TrackOrderFormValues) => {
    trackOrder.reset();
    setErrorMessage(null);
    setCopiedTrackingCode(false);

    try {
      await trackOrder.mutateAsync({
        order_number: values.order_number.trim(),
        phone: normalizeBdPhoneInput(values.phone),
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 429) {
          setErrorMessage(
            "Too many tracking attempts. Please wait a few minutes and try again.",
          );
          return;
        }
        if (error.status === 404) {
          setErrorMessage(
            error.detail ||
              "We could not find an order with that Order ID and phone number.",
          );
          return;
        }
        setErrorMessage(
          error.detail || "Unable to track your order right now. Please try again.",
        );
        return;
      }
      setErrorMessage("An unexpected error occurred. Please try again.");
    }
  };

  const handleCopyTrackingCode = async (code: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedTrackingCode(true);
      window.setTimeout(() => setCopiedTrackingCode(false), 2000);
    } catch {
      setCopiedTrackingCode(false);
    }
  };

  const contactPhone = publicSettings?.contact_phone?.trim() ?? "";
  const telDigits = contactPhone.replace(/[^\d+]/g, "");
  const telHref = telDigits ? `tel:${telDigits}` : null;

  const contactWhatsapp = publicSettings?.contact_whatsapp?.trim() ?? "";
  const whatsappHref =
    order && contactWhatsapp
      ? buildWhatsAppSupportHref(contactWhatsapp, order.order_number)
      : null;

  return (
    <section className="mx-auto max-w-2xl space-y-6 py-8 sm:py-12">
      <div className="space-y-2 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-muted-foreground">
          <Truck className="size-3.5 text-primary" aria-hidden="true" />
          Cash on Delivery Order Tracking
        </span>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Track Your Order
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your Order ID and the 11-digit phone number used at checkout. No
          login required.
        </p>
      </div>

      {/* Lookup Form Card */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        {errorMessage ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="track-order-number">Order ID</Label>
            <Input
              id="track-order-number"
              type="text"
              autoComplete="off"
              placeholder="e.g. AT-XXXXXXXX"
              aria-invalid={Boolean(errors.order_number)}
              disabled={isPending}
              className="min-h-11 font-mono"
              {...register("order_number")}
            />
            {errors.order_number?.message ? (
              <p role="alert" className="text-sm text-destructive">
                {errors.order_number.message}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Shown on your order confirmation page.
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="track-order-phone">Phone number</Label>
            <Input
              id="track-order-phone"
              type="tel"
              inputMode="numeric"
              maxLength={11}
              pattern="01[3-9][0-9]{8}"
              autoComplete="tel"
              placeholder="017XXXXXXXX"
              aria-invalid={Boolean(phoneError)}
              disabled={isPending}
              className="min-h-11"
              {...phoneField}
              onChange={(event) => {
                const sanitized = sanitizeBdPhoneInput(event.currentTarget.value);
                event.currentTarget.value = sanitized;
                void phoneField.onChange(event);
              }}
            />
            {phoneError ? (
              <p role="alert" className="text-sm text-destructive">
                {phoneError}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).
              </p>
            )}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isPending}
          className="min-h-11 w-full gap-2"
        >
          <Search className="size-4" aria-hidden="true" />
          {isPending ? "Tracking order..." : "Track order"}
        </Button>
      </form>

      {/* Tracking Result */}
      {order ? (
        <div className="space-y-5">
          {/* Header & Summary */}
          <div className="space-y-5 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Order ID
                </p>
                <h2 className="font-mono text-xl font-bold tracking-tight break-all sm:text-2xl">
                  {order.order_number}
                </h2>
                {formatTimestamp(order.placed_at) ? (
                  <p className="text-xs text-muted-foreground">
                    Placed on {formatTimestamp(order.placed_at)}
                  </p>
                ) : null}
              </div>

              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                  getStatusBadgeClassName(order.status),
                )}
              >
                {order.status_label}
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-lg border border-border/70 bg-muted/20 p-3.5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Customer
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {order.masked_name}
                </dd>
              </div>

              <div className="rounded-lg border border-border/70 bg-muted/20 p-3.5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Cash on Delivery Amount
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {formatMoney(order.cod_amount)}
                </dd>
              </div>

              <div className="rounded-lg border border-border/70 bg-muted/20 p-3.5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Courier
                </dt>
                <dd className="mt-1 font-semibold text-foreground">
                  {order.courier_name || "Not assigned yet"}
                </dd>
              </div>

              <div className="rounded-lg border border-border/70 bg-muted/20 p-3.5">
                <dt className="text-xs font-medium text-muted-foreground">
                  Tracking Code
                </dt>
                <dd className="mt-1 flex items-center justify-between gap-2">
                  {order.tracking_code ? (
                    <>
                      <span className="truncate font-mono font-semibold text-foreground">
                        {order.tracking_code}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-8 shrink-0 gap-1 px-2 text-xs"
                        onClick={() =>
                          handleCopyTrackingCode(order.tracking_code!)
                        }
                        aria-label="Copy tracking code"
                      >
                        {copiedTrackingCode ? (
                          <>
                            <Check className="size-3.5 text-emerald-600" aria-hidden="true" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="size-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </Button>
                    </>
                  ) : (
                    <span className="text-muted-foreground">
                      Not assigned yet
                    </span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          {/* Order Timeline Stepper */}
          <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="flex items-center gap-2">
              <Package className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-base font-semibold">Order timeline</h3>
            </div>

            <ol className="space-y-0">
              {order.timeline.map((step, index) => {
                const isLast = index === order.timeline.length - 1;
                const formattedTime = formatTimestamp(step.timestamp);

                return (
                  <li
                    key={step.key}
                    aria-current={step.current ? "step" : undefined}
                    className="relative flex gap-3.5 pb-6 last:pb-0"
                  >
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute left-4 top-8 -ml-px h-[calc(100%-2rem)] w-0.5",
                          step.completed ? "bg-primary/40" : "bg-border",
                        )}
                      />
                    ) : null}

                    <TimelineStepIcon step={step} />

                    <div className="min-w-0 flex-1 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            getTimelineStepLabelClassName(step),
                          )}
                        >
                          {step.label}
                        </p>
                        {step.current ? (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground">
                            Current
                          </span>
                        ) : null}
                      </div>
                      {formattedTime ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formattedTime}
                        </p>
                      ) : !step.completed ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Pending
                        </p>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Support CTA Card */}
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-muted/20 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Headphones className="size-4" aria-hidden="true" />
              </span>
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-foreground">
                  Need help with this order?
                </h3>
                <p className="text-xs text-muted-foreground">
                  Share your Order ID{" "}
                  <span className="font-mono font-medium text-foreground">
                    {order.order_number}
                  </span>{" "}
                  with our support team for quick assistance.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ size: "sm" }),
                    "min-h-10 gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700",
                  )}
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  WhatsApp Support
                </a>
              ) : null}

              {telHref ? (
                <a
                  href={telHref}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "min-h-10 gap-1.5",
                  )}
                >
                  <Phone className="size-4" aria-hidden="true" />
                  Call {contactPhone}
                </a>
              ) : null}

              <Link
                href="/contact"
                className={cn(
                  buttonVariants({
                    variant: whatsappHref || telHref ? "ghost" : "default",
                    size: "sm",
                  }),
                  "min-h-10",
                )}
              >
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
