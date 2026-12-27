"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import { saveLastOrder } from "@/lib/checkout/lastOrder";
import {
  BD_DISTRICTS,
  findDistrict,
  getDeliveryZoneForDistrict,
  getThanasForDistrict,
} from "@/lib/data/bdLocations";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { useCreateOrder } from "@/lib/hooks/api/order/createOrder";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import { en } from "@/lib/i18n/en";
import { useCartStore } from "@/lib/store/cartStore";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  getDiscountBreakdown,
} from "@/lib/store/cartValidation";
import type { OrderCreatePayload } from "@/lib/types/orderTypes";
import { cn } from "@/lib/utils";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/lib/validation/checkoutSchema";
import {
  getBdPhoneValidationError,
  normalizeBdPhoneInput,
  sanitizeBdPhoneInput,
} from "@/lib/validation/authSchemas";

function newIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

type DuplicateWarning = {
  details: string;
  payload: OrderCreatePayload;
};

export function CheckoutComponent() {
  const router = useRouter();
  const isClient = useIsHydrated();
  const items = useCartStore((state) => state.items);
  const cartHydrated = useCartStore((state) => state.hydrated);
  const clearCart = useCartStore((state) => state.clear);

  const validateCart = useValidateCart();
  const { mutate: validate } = validateCart;
  const createOrder = useCreateOrder();
  // One key per checkout attempt: retrying the same submission replays instead of duplicating.
  const [idempotencyKey, setIdempotencyKey] = useState(() => newIdempotencyKey());

  const [formError, setFormError] = useState<string | null>(null);
  const [duplicateWarning, setDuplicateWarning] = useState<DuplicateWarning | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "",
      district: "",
      thana: "",
      address: "",
      note: "",
      offersOptIn: false,
    },
  });

  const districtValue = useWatch({ control, name: "district" }) ?? "";
  const thanaValue = useWatch({ control, name: "thana" }) ?? "";
  const phoneValue = useWatch({ control, name: "phone" }) ?? "";
  const phoneLiveError =
    phoneValue.length > 0 ? getBdPhoneValidationError(phoneValue) : null;
  const phoneError = errors.phone?.message ?? phoneLiveError;
  const phoneField = register("phone");
  const zone = getDeliveryZoneForDistrict(districtValue);
  const knownDistrict = findDistrict(districtValue);
  const thanaOptions = getThanasForDistrict(districtValue);
  const trimmedThana = thanaValue.trim();
  const selectableThanas =
    trimmedThana && !thanaOptions.includes(trimmedThana)
      ? [trimmedThana, ...thanaOptions]
      : thanaOptions;

  const validationPayload = useMemo(
    () =>
      items.length > 0
        ? createCartValidationPayload(items, zone, appliedCoupon)
        : null,
    [appliedCoupon, items, zone],
  );
  const signature = useMemo(
    () => (validationPayload ? getCartValidationSignature(validationPayload) : null),
    [validationPayload],
  );

  useEffect(() => {
    if (!cartHydrated || !validationPayload || !signature) return;
    validate(validationPayload);
  }, [cartHydrated, signature, validationPayload, validate]);

  const mutationSignature = validateCart.variables
    ? getCartValidationSignature(validateCart.variables)
    : null;
  const mutationMatches = Boolean(signature) && mutationSignature === signature;
  const validatedCart =
    mutationMatches && validateCart.isSuccess ? validateCart.data : undefined;
  const validationPending = mutationMatches && validateCart.isPending;
  const validationFailed = mutationMatches && validateCart.isError;
  const discountBreakdown = validatedCart
    ? getDiscountBreakdown(validatedCart.discount, validatedCart.coupon_discount)
    : null;
  const submitting = createOrder.isPending;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim();
    if (!code || items.length === 0) return;
    setCouponError(null);
    setApplyingCoupon(true);
    try {
      const nextPayload = createCartValidationPayload(items, zone, code);
      await validateCart.mutateAsync(nextPayload);
      setAppliedCoupon(code);
    } catch (error) {
      setAppliedCoupon(null);
      setCouponError(
        error instanceof ApiError && error.detail
          ? error.detail
          : en.cart.couponError,
      );
      validate(createCartValidationPayload(items, zone, null));
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponError(null);
  };

  const submitOrder = async (payload: OrderCreatePayload, key: string) => {
    setFormError(null);
    try {
      const order = await createOrder.mutateAsync({
        payload,
        idempotencyKey: key,
      });
      saveLastOrder(order);
      clearCart();
      router.replace(`/checkout/success/${encodeURIComponent(order.order_number)}`);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setFormError(en.errors.unexpected);
        return;
      }

      if (error.code === "duplicate_warning") {
        setDuplicateWarning({
          details: error.fieldErrors.duplicate_orders ?? error.detail,
          payload,
        });
        return;
      }

      if (error.code === "active_order_exists") {
        setFormError(error.detail);
        return;
      }

      if (error.fieldErrors.name) setError("name", { message: error.fieldErrors.name });
      if (error.fieldErrors.phone) setError("phone", { message: error.fieldErrors.phone });
      if (error.fieldErrors.district) {
        setError("district", { message: error.fieldErrors.district });
      }
      if (error.fieldErrors.thana) setError("thana", { message: error.fieldErrors.thana });
      if (error.fieldErrors.address) {
        setError("address", { message: error.fieldErrors.address });
      }
      if (error.fieldErrors.note) setError("note", { message: error.fieldErrors.note });
      setFormError(error.detail || en.checkout.placeOrderError);
    }
  };

  const onSubmit = async (values: CheckoutFormValues) => {
    const phoneValidationError = getBdPhoneValidationError(values.phone);
    if (phoneValidationError) {
      setError("phone", { message: phoneValidationError });
      return;
    }
    if (!validatedCart) return;
    const district = findDistrict(values.district);
    if (!district) return;

    const trimmedNote = values.note.trim();
    const payload: OrderCreatePayload = {
      name: values.name.trim(),
      phone: normalizeBdPhoneInput(values.phone),
      district: district.name,
      thana: values.thana.trim(),
      address: values.address.trim(),
      note: trimmedNote === "" ? null : trimmedNote,
      delivery_zone: getDeliveryZoneForDistrict(district.name),
      items: items.map(({ variantId, quantity }) => ({
        variant_id: variantId,
        quantity,
      })),
      offers_opt_in: values.offersOptIn,
      payment_method: "cod",
      duplicate_override: false,
      coupon_code: appliedCoupon,
    };

    setDuplicateWarning(null);
    await submitOrder(payload, idempotencyKey);
  };

  const handleDuplicateOverride = async () => {
    if (!duplicateWarning) return;
    const payload: OrderCreatePayload = {
      ...duplicateWarning.payload,
      duplicate_override: true,
    };
    const nextKey = newIdempotencyKey();
    setIdempotencyKey(nextKey);
    setDuplicateWarning(null);
    await submitOrder(payload, nextKey);
  };

  if (!isClient || !cartHydrated) {
    return (
      <section className="py-10">
        <p role="status" className="text-sm text-muted-foreground">
          {en.common.loading}
        </p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight">{en.checkout.emptyTitle}</h1>
        <p className="text-sm text-muted-foreground">{en.checkout.emptyDescription}</p>
        <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "mt-2 min-h-11")}>
          {en.cart.continueShopping}
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6 py-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{en.checkout.title}</h1>
        <p className="text-sm text-muted-foreground">{en.checkout.subtitle}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
          noValidate
        >
          <h2 className="text-lg font-semibold">{en.checkout.contactHeading}</h2>

          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <HugeiconsIcon icon={AlertCircleIcon} size={18} className="mt-0.5 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-name">{en.checkout.nameLabel}</Label>
            <Input
              id="checkout-name"
              type="text"
              autoComplete="name"
              placeholder={en.checkout.namePlaceholder}
              aria-invalid={Boolean(errors.name)}
              disabled={submitting}
              {...register("name")}
            />
            {errors.name?.message ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-phone">{en.checkout.phoneLabel}</Label>
            <Input
              id="checkout-phone"
              type="tel"
              inputMode="numeric"
              maxLength={11}
              pattern="01[3-9][0-9]{8}"
              autoComplete="tel"
              placeholder={en.checkout.phonePlaceholder}
              aria-invalid={Boolean(phoneError)}
              disabled={submitting}
              {...phoneField}
              onChange={(event) => {
                const sanitized = sanitizeBdPhoneInput(event.currentTarget.value);
                event.currentTarget.value = sanitized;
                void phoneField.onChange(event);
              }}
            />
            <p className="text-xs text-muted-foreground">{en.checkout.phoneHint}</p>
            {phoneError ? (
              <p role="alert" className="text-sm text-destructive">
                {phoneError}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="checkout-district">{en.checkout.districtLabel}</Label>
              <Select
                value={districtValue || null}
                onValueChange={(value) => {
                  const next = value ?? "";
                  setValue("district", next, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  setValue("thana", "", { shouldValidate: false });
                }}
                disabled={submitting}
              >
                <SelectTrigger
                  id="checkout-district"
                  aria-invalid={Boolean(errors.district)}
                >
                  <SelectValue placeholder={en.checkout.districtPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {BD_DISTRICTS.map((district) => (
                    <SelectItem key={district.name} value={district.name}>
                      {district.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.district?.message ? (
                <p className="text-sm text-destructive">{errors.district.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="checkout-thana">{en.checkout.thanaLabel}</Label>
              <Select
                value={thanaValue || null}
                onValueChange={(value) => {
                  const next = value ?? "";
                  setValue("thana", next, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
                disabled={!districtValue || submitting}
              >
                <SelectTrigger
                  id="checkout-thana"
                  aria-invalid={Boolean(errors.thana)}
                >
                  <SelectValue placeholder={en.checkout.thanaPlaceholder} />
                </SelectTrigger>
                <SelectContent>
                  {selectableThanas.map((thana) => (
                    <SelectItem key={thana} value={thana}>
                      {thana}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.thana?.message ? (
                <p className="text-sm text-destructive">{errors.thana.message}</p>
              ) : !districtValue ? (
                <p className="text-xs text-muted-foreground">{en.checkout.thanaHint}</p>
              ) : null}
            </div>
          </div>

          {knownDistrict ? (
            <p className="text-xs text-muted-foreground">
              {en.checkout.deliveryZoneLabel}:{" "}
              <span className="font-medium text-foreground">
                {zone === "dhaka" ? en.cart.dhaka : en.cart.outsideDhaka}
              </span>
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-address">{en.checkout.addressLabel}</Label>
            <textarea
              id="checkout-address"
              rows={3}
              autoComplete="street-address"
              placeholder={en.checkout.addressPlaceholder}
              aria-invalid={Boolean(errors.address)}
              disabled={submitting}
              className="min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30"
              {...register("address")}
            />
            {errors.address?.message ? (
              <p className="text-sm text-destructive">{errors.address.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-note">{en.checkout.noteLabel}</Label>
            <textarea
              id="checkout-note"
              rows={2}
              placeholder={en.checkout.notePlaceholder}
              aria-invalid={Boolean(errors.note)}
              disabled={submitting}
              className="min-h-16 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive md:text-sm dark:bg-input/30"
              {...register("note")}
            />
            {errors.note?.message ? (
              <p className="text-sm text-destructive">{errors.note.message}</p>
            ) : null}
          </div>

          <fieldset className="space-y-2 rounded-lg border border-border p-4">
            <legend className="px-1 text-sm font-medium">{en.checkout.paymentLabel}</legend>
            <div className="flex items-start gap-3">
              <input
                id="checkout-payment-cod"
                type="radio"
                name="payment_method"
                checked
                readOnly
                className="mt-1 size-4 accent-primary"
              />
              <div className="space-y-0.5">
                <Label htmlFor="checkout-payment-cod">{en.checkout.paymentCod}</Label>
                <p className="text-xs text-muted-foreground">{en.checkout.paymentCodHint}</p>
              </div>
            </div>
          </fieldset>

          <div className="flex items-start gap-3">
            <input
              id="checkout-offers-opt-in"
              type="checkbox"
              className="mt-0.5 size-4 accent-primary"
              disabled={submitting}
              {...register("offersOptIn")}
            />
            <Label htmlFor="checkout-offers-opt-in" className="font-normal">
              {en.checkout.offersOptIn}
            </Label>
          </div>

          {duplicateWarning ? (
            <div
              role="alert"
              className="space-y-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-sm"
            >
              <div className="space-y-1">
                <p className="font-semibold">{en.checkout.duplicateTitle}</p>
                <p>{en.checkout.duplicateBody}</p>
                <p className="font-mono text-xs break-words">{duplicateWarning.details}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  disabled={submitting}
                  onClick={handleDuplicateOverride}
                >
                  {submitting ? en.checkout.submitting : en.checkout.duplicateOverride}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  disabled={submitting}
                  onClick={() => setDuplicateWarning(null)}
                >
                  {en.checkout.duplicateCancel}
                </Button>
              </div>
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={!validatedCart || submitting || Boolean(duplicateWarning)}
            className="min-h-12 w-full"
          >
            {submitting ? en.checkout.submitting : en.checkout.submit}
          </Button>
        </form>

        <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs lg:sticky lg:top-6">
          <h2 className="text-lg font-semibold">{en.checkout.summaryTitle}</h2>

          {validationPending ? (
            <p role="status" className="text-sm text-muted-foreground">
              {en.checkout.validating}
            </p>
          ) : null}

          {validationFailed ? (
            <div role="alert" className="space-y-2">
              <p className="text-sm text-destructive">
                {validateCart.error?.detail || en.checkout.validationError}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  onClick={() => {
                    if (signature && validationPayload) validate(validationPayload);
                  }}
                >
                  {en.checkout.retry}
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
            <>
              <ul className="space-y-2 border-b border-border pb-4 text-sm">
                {validatedCart.items.map((item) => (
                  <li key={item.variant_id} className="flex justify-between gap-3">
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
            </>
          ) : null}

          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="checkout-coupon" className="text-sm font-medium">
              {en.cart.coupon}
            </Label>
            <div className="flex gap-2">
              <Input
                id="checkout-coupon"
                type="text"
                value={couponInput}
                onChange={(event) => {
                  setCouponInput(event.target.value);
                  if (couponError) setCouponError(null);
                }}
                placeholder={en.cart.couponPlaceholder}
                disabled={applyingCoupon || submitting}
                className="min-h-11"
              />
              {appliedCoupon ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 shrink-0"
                  disabled={submitting}
                  onClick={handleRemoveCoupon}
                >
                  {en.cart.removeCoupon}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 shrink-0"
                  disabled={applyingCoupon || submitting || couponInput.trim() === ""}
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
        </aside>
      </div>
    </section>
  );
}
