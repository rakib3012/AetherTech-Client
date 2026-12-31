"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Check, ChevronDown, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { trackGa4Event } from "@/lib/analytics/ga4";
import {
  generateMetaEventId,
  readMetaBrowserCookies,
  trackMetaEvent,
} from "@/lib/analytics/metaPixel";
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
import { useIncompleteOrderCapture } from "@/lib/hooks/useIncompleteOrderCapture";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import { useCartStore } from "@/lib/store/cartStore";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  getDiscountBreakdown,
} from "@/lib/store/cartValidation";
import type { IncompleteOrderCartItem } from "@/lib/types/incompleteOrderTypes";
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

const DELIVERY_REASON_LABELS = {
  zone_rate: "Standard area rate",
  product_rate: "Product delivery rate",
  free: "Free delivery",
} as const;

const SORTED_DISTRICT_NAMES: readonly string[] = [...BD_DISTRICTS]
  .map((district) => district.name)
  .sort((a, b) => a.localeCompare(b));

interface SearchableSelectProps {
  id: string;
  value: string;
  options: readonly string[];
  placeholder: string;
  searchPlaceholder: string;
  emptyMessage: string;
  disabled?: boolean;
  invalid?: boolean;
  onChange: (value: string) => void;
}

function SearchableSelect({
  id,
  value,
  options,
  placeholder,
  searchPlaceholder,
  emptyMessage,
  disabled = false,
  invalid = false,
  onChange,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return options;
    return options.filter((option) => option.toLowerCase().includes(query));
  }, [options, searchQuery]);

  useEffect(() => {
    if (!open) return;

    searchInputRef.current?.focus();

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
        setSearchQuery("");
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setSearchQuery("");
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSelect = (option: string) => {
    onChange(option);
    setOpen(false);
    setSearchQuery("");
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={open ? `${id}-listbox` : undefined}
        aria-invalid={invalid}
        disabled={disabled}
        onClick={() => {
          setOpen((prev) => {
            if (prev) setSearchQuery("");
            return !prev;
          });
        }}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-input/30",
          !value && "text-muted-foreground",
        )}
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown
          size={16}
          className={cn(
            "shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div className="absolute right-0 left-0 z-40 mt-1.5 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow-md">
          <div className="sticky top-0 border-b border-border bg-popover p-2">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && filteredOptions.length > 0) {
                    event.preventDefault();
                    handleSelect(filteredOptions[0]);
                  }
                }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-8 pl-8 text-sm"
              />
            </div>
          </div>

          <div
            id={`${id}-listbox`}
            role="listbox"
            className="max-h-60 overflow-y-auto p-1"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = option === value;
                return (
                  <button
                    key={option}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground focus-visible:outline-none",
                      isSelected && "bg-accent/60 font-medium",
                    )}
                  >
                    <span className="truncate">{option}</span>
                    {isSelected ? (
                      <Check size={15} className="shrink-0 text-primary" aria-hidden="true" />
                    ) : null}
                  </button>
                );
              })
            ) : (
              <p className="px-2.5 py-3 text-center text-xs text-muted-foreground">
                {emptyMessage}
              </p>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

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

export function CheckoutComponent({
  incompleteOrderThrottleSeconds,
}: {
  incompleteOrderThrottleSeconds?: number;
} = {}) {
  const router = useRouter();
  const isClient = useIsHydrated();
  const items = useCartStore((state) => state.items);
  const cartDeliveryZone = useCartStore((state) => state.deliveryZone);
  const setCartDeliveryZone = useCartStore((state) => state.setDeliveryZone);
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
  const [website, setWebsite] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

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

  const nameValue = useWatch({ control, name: "name" }) ?? "";
  const districtValue = useWatch({ control, name: "district" }) ?? "";
  const thanaValue = useWatch({ control, name: "thana" }) ?? "";
  const addressValue = useWatch({ control, name: "address" }) ?? "";
  const phoneValue = useWatch({ control, name: "phone" }) ?? "";
  const phoneLiveError =
    phoneValue.length > 0 ? getBdPhoneValidationError(phoneValue) : null;
  const phoneError = errors.phone?.message ?? phoneLiveError;
  const phoneField = register("phone");
  const knownDistrict = findDistrict(districtValue);
  const zone = knownDistrict
    ? getDeliveryZoneForDistrict(knownDistrict.name)
    : cartDeliveryZone;
  const thanaOptions = getThanasForDistrict(districtValue);
  const trimmedThana = thanaValue.trim();
  const selectableThanas = useMemo(() => {
    const sorted = [...thanaOptions].sort((a, b) => a.localeCompare(b));
    return trimmedThana && !sorted.includes(trimmedThana)
      ? [trimmedThana, ...sorted]
      : sorted;
  }, [thanaOptions, trimmedThana]);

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

  const initiatedCheckoutRef = useRef(false);
  useEffect(() => {
    if (!validatedCart || initiatedCheckoutRef.current) return;
    initiatedCheckoutRef.current = true;
    const totalQty = validatedCart.items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    trackMetaEvent("InitiateCheckout", {
      currency: "BDT",
      value: Number(validatedCart.total),
      num_items: totalQty,
      content_ids: validatedCart.items.map((item) => item.sku),
    });
    trackGa4Event("begin_checkout", {
      currency: "BDT",
      value: Number(validatedCart.total),
      items: validatedCart.items.map((item) => ({
        item_id: item.sku,
        item_name: item.product_name,
        price: Number(item.unit_price),
        quantity: item.quantity,
      })),
    });
  }, [validatedCart]);

  const captureCart = useMemo<IncompleteOrderCartItem[]>(() => {
    if (validatedCart?.items?.length) {
      return validatedCart.items.map((item) => ({
        variant_id: item.variant_id,
        product_id: item.product_id,
        product_name: item.product_name,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.unit_price,
      }));
    }
    return items.map((item) => ({
      variant_id: item.variantId,
      product_id: null,
      product_name: `Variant #${item.variantId}`,
      sku: null,
      quantity: item.quantity,
      unit_price: null,
    }));
  }, [items, validatedCart]);

  useIncompleteOrderCapture({
    phone: phoneValue,
    name: nameValue,
    district: districtValue,
    thana: thanaValue,
    address: addressValue,
    cart: captureCart,
    website,
    throttleSeconds: incompleteOrderThrottleSeconds,
    disabled:
      submitting ||
      orderPlaced ||
      !isClient ||
      !cartHydrated ||
      items.length === 0,
  });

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
          : "This coupon code could not be applied.",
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
      const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0);
      trackMetaEvent(
        "Purchase",
        {
          currency: "BDT",
          value: Number(order.total),
          content_type: "product",
          content_ids: order.items.map((item) => item.sku),
          num_items: totalQty,
          order_id: order.order_number,
        },
        order.meta_event_id ?? payload.meta_event_id ?? undefined,
      );
      trackGa4Event("purchase", {
        transaction_id: order.order_number,
        currency: "BDT",
        value: Number(order.total),
        shipping: Number(order.delivery_charge),
        items: order.items.map((item) => ({
          item_id: item.sku,
          item_name: item.product_name,
          price: Number(item.unit_price),
          quantity: item.quantity,
        })),
      });
      setOrderPlaced(true);
      saveLastOrder(order);
      clearCart();
      router.replace(`/checkout/success/${encodeURIComponent(order.order_number)}`);
    } catch (error) {
      if (!(error instanceof ApiError)) {
        setFormError("An unexpected error occurred. Please try again.");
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
      setFormError(
        error.detail || "We could not place your order. Please try again.",
      );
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
    const { fbp, fbc } = readMetaBrowserCookies();
    const metaEventId = generateMetaEventId("purchase");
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
      fbp,
      fbc,
      meta_event_id: metaEventId,
    };

    setDuplicateWarning(null);
    await submitOrder(payload, idempotencyKey);
  };

  const handleDuplicateOverride = async () => {
    if (!duplicateWarning) return;
    const payload: OrderCreatePayload = {
      ...duplicateWarning.payload,
      duplicate_override: true,
      meta_event_id: generateMetaEventId("purchase"),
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
          Loading...
        </p>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <h1 className="text-2xl font-bold tracking-tight">Your cart is empty</h1>
        <p className="text-sm text-muted-foreground">
          Add a product to your cart before checking out.
        </p>
        <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "mt-2 min-h-11")}>
          Continue shopping
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-6 py-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Checkout</h1>
        <p className="text-sm text-muted-foreground">
          Cash on Delivery anywhere in Bangladesh. No account needed.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
          noValidate
        >
          <h2 className="text-lg font-semibold">Contact and delivery</h2>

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
            <Label htmlFor="checkout-name">Full name</Label>
            <Input
              id="checkout-name"
              type="text"
              autoComplete="name"
              placeholder="Rakib Hasan"
              aria-invalid={Boolean(errors.name)}
              disabled={submitting}
              {...register("name")}
            />
            {errors.name?.message ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-phone">Phone number</Label>
            <Input
              id="checkout-phone"
              type="tel"
              inputMode="numeric"
              maxLength={11}
              pattern="01[3-9][0-9]{8}"
              autoComplete="tel"
              placeholder="01712345678"
              aria-invalid={Boolean(phoneError)}
              disabled={submitting}
              {...phoneField}
              onChange={(event) => {
                const sanitized = sanitizeBdPhoneInput(event.currentTarget.value);
                event.currentTarget.value = sanitized;
                void phoneField.onChange(event);
              }}
            />
            <p className="text-xs text-muted-foreground">
              11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).
            </p>
            {phoneError ? (
              <p role="alert" className="text-sm text-destructive">
                {phoneError}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="checkout-district">District</Label>
              <SearchableSelect
                id="checkout-district"
                value={districtValue}
                options={SORTED_DISTRICT_NAMES}
                placeholder="Select district"
                searchPlaceholder="Search district..."
                emptyMessage="No matching district found."
                disabled={submitting}
                invalid={Boolean(errors.district)}
                onChange={(next) => {
                  setValue("district", next, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                  setValue("thana", "", { shouldValidate: false });
                  if (findDistrict(next)) {
                    setCartDeliveryZone(getDeliveryZoneForDistrict(next));
                  }
                }}
              />
              {errors.district?.message ? (
                <p className="text-sm text-destructive">{errors.district.message}</p>
              ) : null}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="checkout-thana">Thana / Upazila</Label>
              <SearchableSelect
                id="checkout-thana"
                value={thanaValue}
                options={selectableThanas}
                placeholder="Select thana"
                searchPlaceholder="Search thana..."
                emptyMessage="No matching thana found."
                disabled={!districtValue || submitting}
                invalid={Boolean(errors.thana)}
                onChange={(next) => {
                  setValue("thana", next, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }}
              />
              {errors.thana?.message ? (
                <p className="text-sm text-destructive">{errors.thana.message}</p>
              ) : !districtValue ? (
                <p className="text-xs text-muted-foreground">
                  Select a district first to see thana suggestions.
                </p>
              ) : null}
            </div>
          </div>

          {knownDistrict ? (
            <p className="text-xs text-muted-foreground">
              Delivery area:{" "}
              <span className="font-medium text-foreground">
                {zone === "dhaka" ? "Dhaka" : "Outside Dhaka"}
              </span>
            </p>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="checkout-address">Full address</Label>
            <textarea
              id="checkout-address"
              rows={3}
              autoComplete="street-address"
              placeholder="House, road, area"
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
            <Label htmlFor="checkout-note">Delivery note (optional)</Label>
            <textarea
              id="checkout-note"
              rows={2}
              placeholder="Any instruction for the delivery person"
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
            <legend className="px-1 text-sm font-medium">Payment method</legend>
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
                <Label htmlFor="checkout-payment-cod">Cash on Delivery</Label>
                <p className="text-xs text-muted-foreground">
                  Pay the delivery person when your order arrives.
                </p>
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
              Send me offers and updates on WhatsApp
            </Label>
          </div>

          {duplicateWarning ? (
            <div
              role="alert"
              className="space-y-3 rounded-md border border-amber-500/40 bg-amber-500/10 px-3.5 py-3 text-sm"
            >
              <div className="space-y-1">
                <p className="font-semibold">Possible duplicate order</p>
                <p>
                  We found a recent order for this phone number and product:
                </p>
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
                  {submitting ? "Placing your order..." : "Place order anyway"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  disabled={submitting}
                  onClick={() => setDuplicateWarning(null)}
                >
                  Go back and edit
                </Button>
              </div>
            </div>
          ) : null}

          <input
            type="text"
            name="website"
            value={website}
            onChange={(event) => setWebsite(event.currentTarget.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only"
          />

          <p className="text-xs text-muted-foreground">
            We may save your unfinished checkout details so our team can call and help you complete your order.
          </p>

          <Button
            type="submit"
            size="lg"
            disabled={!validatedCart || submitting || Boolean(duplicateWarning)}
            className="min-h-12 w-full"
          >
            {submitting ? "Placing your order..." : "Place order"}
          </Button>
        </form>

        <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs lg:sticky lg:top-6">
          <h2 className="text-lg font-semibold">Order summary</h2>

          {validationPending ? (
            <p role="status" className="text-sm text-muted-foreground">
              Checking prices and stock...
            </p>
          ) : null}

          {validationFailed ? (
            <div role="alert" className="space-y-2">
              <p className="text-sm text-destructive">
                {validateCart.error?.detail ||
                  "We could not check your cart right now. Please try again."}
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
            </>
          ) : null}

          <div className="space-y-2 border-t border-border pt-4">
            <Label htmlFor="checkout-coupon" className="text-sm font-medium">
              Coupon code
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
                placeholder="Enter coupon code"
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
                  Remove
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 shrink-0"
                  disabled={applyingCoupon || submitting || couponInput.trim() === ""}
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
        </aside>
      </div>
    </section>
  );
}
