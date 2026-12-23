"use client";

import Link from "next/link";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { buttonVariants } from "@/Components/ui/button";
import { readLastOrder } from "@/lib/checkout/lastOrder";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import { en } from "@/lib/i18n/en";
import { cn } from "@/lib/utils";

export function CheckoutSuccess({ orderNumber }: { orderNumber: string }) {
  const isClient = useIsHydrated();

  if (!isClient) {
    return (
      <section className="py-10">
        <p role="status" className="text-sm text-muted-foreground">
          {en.common.loading}
        </p>
      </section>
    );
  }

  const storedOrder = readLastOrder();
  const order =
    storedOrder && storedOrder.order_number === orderNumber ? storedOrder : null;

  if (!order) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight">{en.checkout.success.missingTitle}</h1>
        <p className="text-sm text-muted-foreground">
          {en.checkout.success.missingDescription}
        </p>
        <Link href="/" className={cn(buttonVariants({ size: "lg" }), "mt-2 min-h-11")}>
          {en.checkout.success.backHome}
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-6 py-10">
      <div className="space-y-2 rounded-xl border border-border bg-card p-6 text-center shadow-xs">
        <p className="text-sm font-medium text-primary">{en.checkout.success.title}</p>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {en.checkout.success.orderNumberLabel}
        </h1>
        <p className="font-mono text-3xl font-bold tracking-tight break-all sm:text-4xl">
          {order.order_number}
        </p>
        <p className="text-sm text-muted-foreground">{en.checkout.success.confirmNote}</p>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
        <h2 className="text-lg font-semibold">{en.checkout.success.summaryTitle}</h2>

        <ul className="space-y-2 border-b border-border pb-4 text-sm">
          {order.items.map((item, index) => (
            <li key={`${item.sku}-${index}`} className="flex justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate font-medium">{item.product_name}</span>
                <span className="text-xs text-muted-foreground">
                  {Object.values(item.options).join(" · ") || item.sku} × {item.quantity}
                </span>
              </span>
              <span className="shrink-0">{formatMoney(item.line_total)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <span>{en.cart.subtotal}</span>
            <span>{formatMoney(order.subtotal)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>{en.cart.discount}</span>
            <span>−{formatMoney(order.discount)}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span>
              {en.cart.delivery}{" "}
              <span className="text-xs text-muted-foreground">
                ({en.productDetail.deliveryReasons[order.delivery_reason]})
              </span>
            </span>
            <span>{formatMoney(order.delivery_charge)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
            <span>{en.cart.total}</span>
            <span>{formatMoney(order.total)}</span>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{en.checkout.success.paymentNote}</p>
      </div>

      <div className="flex justify-center">
        <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "min-h-11")}>
          {en.checkout.success.continueShopping}
        </Link>
      </div>
    </section>
  );
}
