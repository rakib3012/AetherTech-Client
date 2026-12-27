"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { Button, buttonVariants } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { ApiError } from "@/lib/api/client";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { en } from "@/lib/i18n/en";
import { useCartStore } from "@/lib/store/cartStore";
import { cn } from "@/lib/utils";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  getDiscountBreakdown,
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
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const validateCart = useValidateCart();
  const { mutate: validate } = validateCart;
  const payload = useMemo(
    () => createCartValidationPayload(items, deliveryZone, appliedCoupon),
    [appliedCoupon, deliveryZone, items],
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
  const discountBreakdown = validatedCart
    ? getDiscountBreakdown(validatedCart.discount, validatedCart.coupon_discount)
    : null;
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  const deliveryZoneItems: Record<DeliveryZone, string> = {
    dhaka: en.cart.dhaka,
    outside_dhaka: en.cart.outsideDhaka,
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code || items.length === 0) return;
    setCouponError(null);
    setApplyingCoupon(true);
    try {
      const nextPayload = createCartValidationPayload(items, deliveryZone, code);
      await validateCart.mutateAsync(nextPayload);
      setAppliedCoupon(code);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(
        error instanceof ApiError && error.detail
          ? error.detail
          : en.cart.couponError,
      );
      validate(createCartValidationPayload(items, deliveryZone, null));
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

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
                <Select
                  value={deliveryZone}
                  items={deliveryZoneItems}
                  onValueChange={(value) => {
                    if (value === "dhaka" || value === "outside_dhaka") {
                      setDeliveryZone(value);
                    }
                  }}
                >
                  <SelectTrigger id="cart-delivery-zone" className="min-h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="dhaka">{en.cart.dhaka}</SelectItem>
                    <SelectItem value="outside_dhaka">{en.cart.outsideDhaka}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="cart-coupon" className="text-sm font-medium">
                  {en.cart.coupon}
                </label>
                <div className="flex gap-2">
                  <Input
                    id="cart-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value);
                      if (couponError) setCouponError(null);
                    }}
                    placeholder={en.cart.couponPlaceholder}
                    disabled={applyingCoupon}
                    className="min-h-11"
                  />
                  {appliedCoupon ? (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 shrink-0"
                      onClick={handleRemoveCoupon}
                    >
                      {en.cart.removeCoupon}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 shrink-0"
                      disabled={applyingCoupon || couponInput.trim() === ""}
                      onClick={handleApplyCoupon}
                    >
                      {applyingCoupon ? en.cart.applyingCoupon : en.cart.applyCoupon}
                    </Button>
                  )}
                </div>
                {appliedCoupon && validatedCart?.coupon_code ? (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    {en.cart.couponApplied(validatedCart.coupon_code)}
                  </p>
                ) : null}
                {couponError ? (
                  <p role="alert" className="text-xs text-destructive">
                    {couponError}
                  </p>
                ) : null}
              </div>

              {validationPending ? (
                <p role="status" className="text-sm text-muted-foreground">
                  {en.cart.updating}
                </p>
              ) : null}
              {validationFailed ? (
                <div role="alert" className="space-y-2">
                  <p className="text-sm text-destructive">
                    {validateCart.error?.detail || en.cart.validationError}
                  </p>
                  <div className="flex flex-wrap gap-2">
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
                    {appliedCoupon ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-11"
                        onClick={handleRemoveCoupon}
                      >
                        {en.cart.removeCoupon}
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {validatedCart ? (
                <section aria-label={en.cart.total} className="space-y-3 border-t border-border pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <span>{en.cart.subtotal}</span>
                      <span>{formatMoney(validatedCart.subtotal)}</span>
                    </div>
                    {discountBreakdown && discountBreakdown.offerDiscountPaisa > 0 ? (
                      <div className="flex justify-between gap-4">
                        <span>{en.cart.offerDiscount}</span>
                        <span>−{formatMoney(discountBreakdown.offerDiscount)}</span>
                      </div>
                    ) : null}
                    {discountBreakdown && discountBreakdown.couponDiscountPaisa > 0 ? (
                      <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                        <span>
                          {en.cart.couponDiscount}
                          {validatedCart.coupon_code
                            ? ` (${validatedCart.coupon_code})`
                            : ""}
                        </span>
                        <span>−{formatMoney(discountBreakdown.couponDiscount)}</span>
                      </div>
                    ) : null}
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
