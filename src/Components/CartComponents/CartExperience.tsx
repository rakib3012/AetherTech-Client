"use client";

import { Package, Trash2, X } from "lucide-react";
import Image from "next/image";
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
import { resolveMediaUrl } from "@/lib/api/media";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { useCartStore } from "@/lib/store/cartStore";
import { cn } from "@/lib/utils";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  getDiscountBreakdown,
  type DeliveryZone,
} from "@/lib/store/cartValidation";

const DELIVERY_REASON_LABELS = {
  zone_rate: "Standard area rate",
  product_rate: "Product delivery rate",
  free: "Free delivery",
} as const;

function formatTitleToken(value: string): string {
  const cleaned = value.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return cleaned;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function formatVariantLabel(
  options: Record<string, unknown>,
  sku: string,
): string {
  const values = Object.values(options)
    .map((value) =>
      value === null || value === undefined ? "" : formatTitleToken(String(value)),
    )
    .filter(Boolean);
  return values.length > 0 ? values.join(" / ") : sku;
}

export function CartExperience() {
  const setHydrated = useCartStore((state) => state.setHydrated);

  useEffect(() => {
    void Promise.resolve(useCartStore.persist.rehydrate()).finally(setHydrated);
  }, [setHydrated]);

  return <CartDrawer />;
}

function CartDrawer() {
  const items = useCartStore((state) => state.items);
  const deliveryZone = useCartStore((state) => state.deliveryZone);
  const isOpen = useCartStore((state) => state.isOpen);
  const hydrated = useCartStore((state) => state.hydrated);
  const close = useCartStore((state) => state.close);
  const remove = useCartStore((state) => state.remove);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const replaceVariant = useCartStore((state) => state.replaceVariant);
  const setDeliveryZone = useCartStore((state) => state.setDeliveryZone);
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
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]',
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
    dhaka: "Dhaka",
    outside_dhaka: "Outside Dhaka",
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
          : "This coupon code could not be applied.",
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
              Your cart
            </h2>
            <p className="text-sm text-muted-foreground">
              {itemCount === 1 ? "1 item" : `${itemCount} items`}
            </p>
          </div>
          <Button
            ref={closeButtonRef}
            type="button"
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 rounded-full"
            aria-label="Close cart"
            onClick={close}
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </div>

        {!hydrated || items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <h3 className="text-lg font-semibold">Your cart is empty</h3>
            <p className="text-sm text-muted-foreground">
              Browse the shop and add products to your cart.
            </p>
            <Button className="mt-2 min-h-11" onClick={close}>
              Continue shopping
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
                  const name =
                    item?.product_name ?? `Cart item ${storedItem.variantId}`;
                  const thumb = resolveMediaUrl(item?.image_url);
                  const availableVariants = item?.available_variants ?? [];
                  const hasVariantSwitcher = availableVariants.length > 1;
                  const variantItems = hasVariantSwitcher
                    ? Object.fromEntries(
                        availableVariants.map((variant) => {
                          const label = formatVariantLabel(variant.options, variant.sku);
                          return [
                            String(variant.variant_id),
                            variant.in_stock ? label : `${label} (Out of stock)`,
                          ];
                        }),
                      )
                    : undefined;
                  const optionsLabel = item
                    ? formatVariantLabel(item.options, item.sku)
                    : "";
                  const canIncrease =
                    !item ||
                    item.available_stock === null ||
                    storedItem.quantity < item.available_stock;

                  return (
                    <article
                      key={storedItem.variantId}
                      className="flex items-start justify-between gap-3 border-b border-border pb-4"
                    >
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-md border border-border bg-muted/40">
                        {thumb ? (
                          <Image
                            src={thumb}
                            alt={name}
                            fill
                            sizes="56px"
                            unoptimized={thumb.startsWith("/media/")}
                            className="object-contain p-1"
                          />
                        ) : (
                          <div className="flex size-full items-center justify-center text-muted-foreground">
                            <Package size={20} aria-hidden="true" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <h3 className="font-medium leading-snug">{name}</h3>
                        {item ? (
                          <>
                            {hasVariantSwitcher ? (
                              <Select
                                value={String(storedItem.variantId)}
                                items={variantItems}
                                onValueChange={(nextVal) => {
                                  if (!nextVal) return;
                                  const nextVariantId = Number(nextVal);
                                  if (!Number.isNaN(nextVariantId)) {
                                    replaceVariant(storedItem.variantId, nextVariantId);
                                  }
                                }}
                              >
                                <SelectTrigger
                                  aria-label={`Select variant for ${name}`}
                                  className="h-8 w-auto max-w-full min-w-28 px-2.5 py-1 text-xs"
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {availableVariants.map((variant) => {
                                    const label = formatVariantLabel(
                                      variant.options,
                                      variant.sku,
                                    );
                                    const isOutOfStock = !variant.in_stock;
                                    return (
                                      <SelectItem
                                        key={variant.variant_id}
                                        value={String(variant.variant_id)}
                                        disabled={
                                          isOutOfStock &&
                                          variant.variant_id !== storedItem.variantId
                                        }
                                      >
                                        {isOutOfStock ? `${label} (Out of stock)` : label}
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                            ) : (
                              <p className="text-xs text-muted-foreground">{optionsLabel}</p>
                            )}
                            <p className="text-sm font-semibold">{formatMoney(item.line_total)}</p>
                          </>
                        ) : null}
                        <div className="flex items-center gap-2 pt-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            className="min-h-11 min-w-11"
                            aria-label={`Decrease quantity of ${name}`}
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
                            aria-label={`Increase quantity of ${name}`}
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
                        size="icon"
                        className="min-h-11 min-w-11 shrink-0 rounded-full text-muted-foreground hover:text-destructive"
                        aria-label="Remove item"
                        title="Remove item"
                        onClick={() => remove(storedItem.variantId)}
                      >
                        <Trash2 size={18} aria-hidden="true" />
                      </Button>
                    </article>
                  );
                })}
              </div>

              <div className="space-y-2">
                <label htmlFor="cart-delivery-zone" className="text-sm font-medium">
                  Delivery area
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
                    <SelectItem value="dhaka">Dhaka</SelectItem>
                    <SelectItem value="outside_dhaka">Outside Dhaka</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label htmlFor="cart-coupon" className="text-sm font-medium">
                  Coupon code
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
                    placeholder="Enter coupon code"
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
                      Remove
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11 shrink-0"
                      disabled={applyingCoupon || couponInput.trim() === ""}
                      onClick={handleApplyCoupon}
                    >
                      {applyingCoupon ? "Applying..." : "Apply"}
                    </Button>
                  )}
                </div>
                {appliedCoupon && validatedCart?.coupon_code ? (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Coupon {validatedCart.coupon_code} applied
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
                  Updating your cart...
                </p>
              ) : null}
              {validationFailed ? (
                <div role="alert" className="space-y-2">
                  <p className="text-sm text-destructive">
                    {validateCart.error?.detail ||
                      "We could not validate the cart right now. Please try again."}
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
                      Try again
                    </Button>
                    {appliedCoupon ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="min-h-11"
                        onClick={handleRemoveCoupon}
                      >
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {validatedCart ? (
                <section aria-label="Total" className="space-y-3 border-t border-border pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between gap-4">
                      <span>Subtotal</span>
                      <span>{formatMoney(validatedCart.subtotal)}</span>
                    </div>
                    {discountBreakdown && discountBreakdown.offerDiscountPaisa > 0 ? (
                      <div className="flex justify-between gap-4">
                        <span>Offer discount</span>
                        <span>−{formatMoney(discountBreakdown.offerDiscount)}</span>
                      </div>
                    ) : null}
                    {discountBreakdown && discountBreakdown.couponDiscountPaisa > 0 ? (
                      <div className="flex justify-between gap-4 text-emerald-700 dark:text-emerald-400">
                        <span>
                          Coupon discount
                          {validatedCart.coupon_code
                            ? ` (${validatedCart.coupon_code})`
                            : ""}
                        </span>
                        <span>−{formatMoney(discountBreakdown.couponDiscount)}</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between gap-4">
                      <span>
                        Delivery{" "}
                        <span className="text-xs text-muted-foreground">
                          ({DELIVERY_REASON_LABELS[validatedCart.delivery_reason]})
                        </span>
                      </span>
                      <span>{formatMoney(validatedCart.delivery_charge)}</span>
                    </div>
                    <div className="flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
                      <span>Total</span>
                      <span>{formatMoney(validatedCart.total)}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        role="progressbar"
                        aria-label="Free delivery progress"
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
                        ? `${formatMoney(validatedCart.amount_to_free_delivery)} away from free delivery`
                        : "Free delivery unlocked"}
                    </p>
                  </div>
                </section>
              ) : null}

              <Link
                href="/checkout"
                onClick={close}
                className={cn(buttonVariants({ size: "lg" }), "min-h-12 w-full")}
              >
                Proceed to checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
