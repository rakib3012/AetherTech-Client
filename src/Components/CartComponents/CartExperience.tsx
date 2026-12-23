"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button, buttonVariants } from "@/Components/ui/button";
import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { en } from "@/lib/i18n/en";
import { useCartStore } from "@/lib/store/cartStore";
import { cn } from "@/lib/utils";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  type DeliveryZone,
} from "@/lib/store/cartValidation";

export function CartExperience() {
  const setHydrated = useCartStore((state) => state.setHydrated);

  useEffect(() => {
    void Promise.resolve(useCartStore.persist.rehydrate()).finally(setHydrated);
  }, [setHydrated]);

  return <CartDrawer />;
}

function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const hydrated = useCartStore((state) => state.hydrated);
  const close = useCartStore((state) => state.close);
  const remove = useCartStore((state) => state.remove);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("dhaka");
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const validateCart = useValidateCart();
  const { mutate: validate } = validateCart;
  const payload = useMemo(
    () => createCartValidationPayload(items, deliveryZone),
    [deliveryZone, items],
  );
  const signature = useMemo(
    () => (items.length > 0 ? getCartValidationSignature(payload) : null),
    [items.length, payload],
  );

  useEffect(() => {
    if (!hydrated || !isOpen) return;
    if (!signature) return;
    validate(payload);
  }, [hydrated, isOpen, payload, signature, validate]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]',
      );
      const first = focusableElements.item(0);
      const last = focusableElements.item(focusableElements.length - 1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [close, isOpen]);

  if (!isOpen) return null;

  const mutationSignature = validateCart.variables
    ? getCartValidationSignature(validateCart.variables)
    : null;
  const mutationMatchesCart = Boolean(signature) && mutationSignature === signature;
  const validatedCart =
    mutationMatchesCart && validateCart.isSuccess ? validateCart.data : undefined;
  const validationPending = mutationMatchesCart && validateCart.isPending;
  const validationFailed = mutationMatchesCart && validateCart.isError;
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-background shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 id="cart-title" className="text-xl font-semibold">
              {en.cart.title}
            </h2>
            <p className="text-sm text-muted-foreground">{en.cart.itemCount(itemCount)}</p>
          </div>
          <Button
            ref={closeButtonRef}
            type="button"
            variant="ghost"
            className="min-h-11 min-w-11"
            onClick={close}
          >
            {en.cart.close}
          </Button>
        </div>

        {!hydrated || items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <h3 className="text-lg font-semibold">{en.cart.emptyTitle}</h3>
            <p className="text-sm text-muted-foreground">{en.cart.emptyDescription}</p>
            <Button className="mt-2 min-h-11" onClick={close}>
              {en.cart.continueShopping}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-5 px-5 py-5">
              <div className="space-y-4">
                {items.map((storedItem) => {
                  const item = validatedCart?.items.find(
                    (entry) => entry.variant_id === storedItem.variantId,
                  );
                  const name = item?.product_name ?? en.cart.unnamedVariant(storedItem.variantId);
                  const options = item
                    ? Object.entries(item.options)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(" · ")
                    : "";
                  const canIncrease =
                    !item ||
                    item.available_stock === null ||
                    storedItem.quantity < item.available_stock;

                  return (
                    <article
                      key={storedItem.variantId}
                      className="flex items-start justify-between gap-4 border-b border-border pb-4"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="font-medium">{name}</h3>
                        {item ? (
                          <>
                            <p className="text-xs text-muted-foreground">{options || item.sku}</p>
                            <p className="text-sm font-semibold">{formatMoney(item.line_total)}</p>
                          </>
                        ) : null}
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="min-h-11 min-w-11"
                            aria-label={en.cart.decreaseQuantity(name)}
                            onClick={() => setQuantity(storedItem.variantId, storedItem.quantity - 1)}
                          >
                            −
                          </Button>
                          <span aria-live="polite" className="min-w-6 text-center">
                            {storedItem.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="min-h-11 min-w-11"
                            aria-label={en.cart.increaseQuantity(name)}
                            disabled={!canIncrease}
                            onClick={() => setQuantity(storedItem.variantId, storedItem.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-11 shrink-0"
                        onClick={() => remove(storedItem.variantId)}
                      >
                        {en.cart.remove}
                      </Button>
                    </article>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label htmlFor="cart-delivery-zone" className="text-sm font-medium">
                  {en.cart.deliveryZone}
                </label>
                <select
                  id="cart-delivery-zone"
                  className="min-h-11 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={deliveryZone}
                  onChange={(event) =>
                    setDeliveryZone(event.target.value as DeliveryZone)
                  }
                >
                  <option value="dhaka">{en.cart.dhaka}</option>
                  <option value="outside_dhaka">{en.cart.outsideDhaka}</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="cart-coupon" className="text-sm font-medium">
                  {en.cart.coupon}
                </label>
                <input
                  id="cart-coupon"
                  className="min-h-11 w-full rounded-md border border-input bg-muted px-3 text-sm"
                  disabled
                  placeholder={en.cart.couponUnavailable}
                />
                <p className="text-xs text-muted-foreground">{en.cart.couponUnavailable}</p>
              </div>

              {validationPending ? (
                <p role="status" className="text-sm text-muted-foreground">
                  {en.cart.updating}
                </p>
              ) : null}
              {validationFailed ? (
                <div role="alert" className="space-y-2">
                  <p className="text-sm text-destructive">{en.cart.validationError}</p>
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11"
                    onClick={() => {
                      if (signature) {
                        validate(payload);
                      }
                    }}
                  >
                    {en.cart.retryValidation}
                  </Button>
                </div>
              ) : null}

              {validatedCart ? (
                <section aria-label={en.cart.total} className="space-y-3 border-t border-border pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <span>{en.cart.subtotal}</span>
                      <span>{formatMoney(validatedCart.subtotal)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>{en.cart.discount}</span>
                      <span>−{formatMoney(validatedCart.discount)}</span>
                    </div>
                    <div className="flex justify-between gap-4">
                      <span>
                        {en.cart.delivery}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({en.productDetail.deliveryReasons[validatedCart.delivery_reason]})
                        </span>
                      </span>
                      <span>{formatMoney(validatedCart.delivery_charge)}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
                      <span>{en.cart.total}</span>
                      <span>{formatMoney(validatedCart.total)}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        role="progressbar"
                        aria-label={en.cart.freeDeliveryProgress}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.min(
                          100,
                          Number(validatedCart.free_delivery_threshold) > 0
                            ? (Number(validatedCart.qualifying_subtotal) /
                                Number(validatedCart.free_delivery_threshold)) *
                                100
                            : 100,
                        )}
                        className="h-full rounded-full bg-primary transition-[width]"
                        style={{
                          width: `${Math.min(
                            100,
                            Number(validatedCart.free_delivery_threshold) > 0
                              ? (Number(validatedCart.qualifying_subtotal) /
                                  Number(validatedCart.free_delivery_threshold)) *
                                  100
                              : 100,
                          )}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {Number(validatedCart.amount_to_free_delivery) > 0
                        ? en.cart.freeDeliveryRemaining(
                            formatMoney(validatedCart.amount_to_free_delivery),
                          )
                        : en.cart.freeDeliveryReached}
                    </p>
                  </div>
                </section>
              ) : null}

              <Link
                href="/checkout"
                onClick={close}
                className={cn(buttonVariants({ size: "lg" }), "min-h-12 w-full")}
              >
                {en.cart.proceedToCheckout}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
