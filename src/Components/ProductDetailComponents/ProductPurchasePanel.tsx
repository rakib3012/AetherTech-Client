"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { getDiscountPercent } from "@/Components/ProductDetailComponents/discountPercent";
import { Button } from "@/Components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { trackGa4Event } from "@/lib/analytics/ga4";
import { trackMetaEvent } from "@/lib/analytics/metaPixel";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { useCartStore } from "@/lib/store/cartStore";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  type DeliveryZone,
} from "@/lib/store/cartValidation";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";
import { cn } from "@/lib/utils";

type ProductVariant = NonNullable<PublicProductDetail["variants"]>[number];

const DELIVERY_REASONS = {
  zone_rate: "Standard area rate",
  product_rate: "Product delivery rate",
  free: "Free delivery",
} as const;

function formatTitleToken(value: string): string {
  const cleaned = value.replace(/[_-]+/g, " ").trim();
  if (!cleaned) return cleaned;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function getVariantPillLabel(variant: ProductVariant): string {
  const values = Object.values(variant.options)
    .map((value) => formatTitleToken(value))
    .filter(Boolean);
  return values.length > 0 ? values.join(" / ") : variant.sku;
}

function getVariantGroupLabel(variants: ProductVariant[]): string {
  const keys = Object.keys(variants[0]?.options ?? {})
    .map((key) => formatTitleToken(key))
    .filter(Boolean);
  return keys.length > 0 ? keys.join(" / ") : "Variant";
}

function getStockBadge(availableStock: number | null | undefined): {
  pillClassName: string;
  dotClassName: string;
  label: string;
} {
  if (availableStock !== null && availableStock !== undefined && availableStock <= 0) {
    return {
      pillClassName:
        "bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20 dark:bg-rose-500/15 dark:text-rose-400",
      dotClassName: "bg-rose-500",
      label: "Out of stock",
    };
  }

  if (
    availableStock !== null &&
    availableStock !== undefined &&
    availableStock > 0 &&
    availableStock <= 3
  ) {
    return {
      pillClassName:
        "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400",
      dotClassName: "bg-amber-500",
      label: `Low stock · Only ${availableStock} left`,
    };
  }

  return {
    pillClassName:
      "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400",
    dotClassName: "bg-emerald-500",
    label:
      availableStock !== null && availableStock !== undefined
        ? `In stock · ${availableStock} available`
        : "In stock",
  };
}

export function ProductPurchasePanel({
  product,
}: {
  product: PublicProductDetail;
}) {
  const router = useRouter();
  const variants = product.variants ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    variants[0]?.id ?? null,
  );
  const [quantity, setQuantity] = useState(1);
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("dhaka");
  const add = useCartStore((state) => state.add);
  const hydrated = useCartStore((state) => state.hydrated);
  const validateCart = useValidateCart();
  const { mutate: validate } = validateCart;
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId);
  const resolvedVariantId = selectedVariant?.id ?? null;
  const availableStock = selectedVariant?.available_stock;
  const isAvailable = availableStock === null || (availableStock ?? 0) > 0;
  const maxQuantity =
    availableStock !== null && availableStock !== undefined && availableStock > 0
      ? availableStock
      : 99;
  const safeQuantity = Math.min(Math.max(1, quantity), maxQuantity);

  const previewPayload = createCartValidationPayload(
    resolvedVariantId !== null
      ? [{ variantId: resolvedVariantId, quantity: safeQuantity }]
      : [],
    deliveryZone,
  );
  const previewSignature =
    resolvedVariantId !== null
      ? getCartValidationSignature(previewPayload)
      : null;

  useEffect(() => {
    if (resolvedVariantId === null) return;
    validate(
      createCartValidationPayload(
        [{ variantId: resolvedVariantId, quantity: safeQuantity }],
        deliveryZone,
      ),
    );
  }, [deliveryZone, resolvedVariantId, safeQuantity, validate]);

  const variantPrice = selectedVariant?.price ?? product.price;
  const discountPercent = getDiscountPercent(variantPrice, product.offer_price);
  const hasOffer = discountPercent !== null;
  const activePrice =
    hasOffer && product.offer_price !== null && product.offer_price !== undefined
      ? product.offer_price
      : variantPrice;
  const trackedProductIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (!selectedVariant || trackedProductIdRef.current === product.id) return;
    trackedProductIdRef.current = product.id;
    trackMetaEvent("ViewContent", {
      content_type: "product",
      content_ids: [selectedVariant.sku],
      content_name: product.name,
      currency: "BDT",
      value: Number(activePrice),
    });
    trackGa4Event("view_item", {
      currency: "BDT",
      value: Number(activePrice),
      items: [
        {
          item_id: selectedVariant.sku,
          item_name: product.name,
          price: Number(activePrice),
          quantity: 1,
        },
      ],
    });
  }, [activePrice, product.id, product.name, selectedVariant]);

  const stockBadge = selectedVariant ? getStockBadge(availableStock) : null;
  const mutationSignature = validateCart.variables
    ? getCartValidationSignature(validateCart.variables)
    : null;
  const mutationMatchesPreview =
    Boolean(previewSignature) && mutationSignature === previewSignature;
  const preview =
    mutationMatchesPreview && validateCart.isSuccess ? validateCart.data : undefined;

  const deliveryZoneItems: Record<DeliveryZone, string> = {
    dhaka: "Dhaka",
    outside_dhaka: "Outside Dhaka",
  };

  const trackAddToCart = (qty: number) => {
    if (!selectedVariant) return;
    trackMetaEvent("AddToCart", {
      content_type: "product",
      content_ids: [selectedVariant.sku],
      currency: "BDT",
      value: Number(activePrice) * qty,
      num_items: qty,
    });
    trackGa4Event("add_to_cart", {
      currency: "BDT",
      value: Number(activePrice) * qty,
      items: [
        {
          item_id: selectedVariant.sku,
          item_name: product.name,
          price: Number(activePrice),
          quantity: qty,
        },
      ],
    });
  };

  const addToCart = () => {
    if (!selectedVariant || !isAvailable || !hydrated) return;
    add(selectedVariant.id, safeQuantity);
    trackAddToCart(safeQuantity);
    toast.success(
      safeQuantity > 1
        ? `Added ${safeQuantity} × "${product.name}" to your cart.`
        : `Added "${product.name}" to your cart.`,
    );
  };

  const orderNow = () => {
    if (!selectedVariant || !isAvailable || !hydrated) return;
    add(selectedVariant.id, safeQuantity);
    trackAddToCart(safeQuantity);
    router.push("/checkout");
  };

  const handleVariantSelect = (variantId: number) => {
    setSelectedVariantId(variantId);
    setQuantity(1);
  };

  const canPurchase = Boolean(selectedVariant && isAvailable && hydrated);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {hasOffer ? (
          <>
            <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
              Offer price
            </p>
            <p className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold">
                {formatMoney(product.offer_price ?? variantPrice)}
              </span>
              <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white dark:bg-rose-500">
                {`${discountPercent}% OFF`}
              </span>
              <del className="text-sm text-muted-foreground">
                <span className="sr-only">Regular price: </span>
                {formatMoney(variantPrice)}
              </del>
            </p>
          </>
        ) : (
          <p className="text-2xl font-bold">{formatMoney(variantPrice)}</p>
        )}

        {stockBadge ? (
          <div aria-live="polite" className="pt-0.5">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                stockBadge.pillClassName,
              )}
            >
              <span
                className={cn("size-1.5 shrink-0 rounded-full", stockBadge.dotClassName)}
                aria-hidden="true"
              />
              {stockBadge.label}
            </span>
          </div>
        ) : null}
      </div>

      {variants.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">{getVariantGroupLabel(variants)}</span>
            {selectedVariant ? (
              <span className="text-muted-foreground">
                {getVariantPillLabel(selectedVariant)}
              </span>
            ) : null}
          </div>
          <div
            role="group"
            aria-label={getVariantGroupLabel(variants)}
            className="flex flex-wrap gap-2"
          >
            {variants.map((variant) => {
              const isSelected = variant.id === selectedVariantId;
              const variantOutOfStock =
                variant.available_stock !== null && variant.available_stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleVariantSelect(variant.id)}
                  className={cn(
                    "min-h-10 rounded-full border px-3.5 py-1.5 text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isSelected
                      ? "border-primary bg-primary/10 font-semibold text-primary ring-2 ring-primary/30"
                      : "border-border bg-background text-foreground hover:border-primary/50 hover:bg-muted/50",
                    variantOutOfStock && !isSelected && "text-muted-foreground line-through opacity-70",
                  )}
                >
                  {getVariantPillLabel(variant)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <span className="block text-sm font-medium">Quantity</span>
        <div className="inline-flex items-center rounded-lg border border-input bg-background">
          <button
            type="button"
            aria-label="Decrease quantity"
            disabled={!isAvailable || safeQuantity <= 1}
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            className="inline-flex size-10 items-center justify-center rounded-l-lg text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-10 px-2 text-center text-sm font-semibold tabular-nums"
          >
            {safeQuantity}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            disabled={!isAvailable || safeQuantity >= maxQuantity}
            onClick={() => setQuantity((current) => Math.min(maxQuantity, current + 1))}
            className="inline-flex size-10 items-center justify-center rounded-r-lg text-foreground transition-colors hover:bg-muted disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="product-delivery-zone" className="text-sm font-medium">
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
          <SelectTrigger id="product-delivery-zone" className="min-h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dhaka">Dhaka</SelectItem>
            <SelectItem value="outside_dhaka">Outside Dhaka</SelectItem>
          </SelectContent>
        </Select>
        <div aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
          {mutationMatchesPreview && validateCart.isPending ? (
            <span>Loading...</span>
          ) : mutationMatchesPreview && validateCart.isError ? (
            <span role="alert">We could not validate the cart right now. Please try again.</span>
          ) : preview ? (
            <span>
              Delivery:{" "}
              <strong className="text-foreground">{formatMoney(preview.delivery_charge)}</strong>{" "}
              <span>({DELIVERY_REASONS[preview.delivery_reason]})</span>
            </span>
          ) : null}
        </div>
      </div>

      <div className="hidden grid-cols-2 gap-3 md:grid">
        <Button
          type="button"
          variant="outline"
          className="min-h-12 w-full"
          disabled={!canPurchase}
          onClick={addToCart}
        >
          <ShoppingCart className="size-4" aria-hidden="true" />
          Add to cart
        </Button>
        <Button
          type="button"
          className="min-h-12 w-full"
          disabled={!canPurchase}
          onClick={orderNow}
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          Order Now
        </Button>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            disabled={!canPurchase}
            onClick={addToCart}
          >
            <ShoppingCart className="size-4" aria-hidden="true" />
            Add to cart
          </Button>
          <Button
            type="button"
            className="min-h-11 w-full"
            disabled={!canPurchase}
            onClick={orderNow}
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Order Now
          </Button>
        </div>
      </div>
    </div>
  );
}
