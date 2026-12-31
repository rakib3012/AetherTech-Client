"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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
import { trackMetaEvent } from "@/lib/analytics/metaPixel";
import { useValidateCart } from "@/lib/hooks/api/cart/validateCart";
import { useCartStore } from "@/lib/store/cartStore";
import {
  createCartValidationPayload,
  getCartValidationSignature,
  type DeliveryZone,
} from "@/lib/store/cartValidation";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";

type ProductVariant = NonNullable<PublicProductDetail["variants"]>[number];

const DELIVERY_REASONS = {
  zone_rate: "Standard area rate",
  product_rate: "Product delivery rate",
  free: "Free delivery",
} as const;

function getVariantLabel(variant: ProductVariant): string {
  const options = Object.entries(variant.options)
    .map(([key, value]) => `${key}: ${value}`)
    .join(" · ");
  return options || variant.sku;
}

export function ProductPurchasePanel({
  product,
}: {
  product: PublicProductDetail;
}) {
  const variants = product.variants ?? [];
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    variants[0]?.id ?? null,
  );
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("dhaka");
  const add = useCartStore((state) => state.add);
  const openCart = useCartStore((state) => state.open);
  const hydrated = useCartStore((state) => state.hydrated);
  const validateCart = useValidateCart();
  const { mutate: validate } = validateCart;
  const selectedVariant = variants.find((variant) => variant.id === selectedVariantId);
  const previewItems = useMemo(
    () =>
      selectedVariant
        ? [{ variantId: selectedVariant.id, quantity: 1 }]
        : [],
    [selectedVariant],
  );
  const previewPayload = useMemo(
    () => createCartValidationPayload(previewItems, deliveryZone),
    [deliveryZone, previewItems],
  );
  const previewSignature = useMemo(
    () =>
      selectedVariant
        ? getCartValidationSignature(previewPayload)
        : null,
    [previewPayload, selectedVariant],
  );
  useEffect(() => {
    if (!selectedVariant || !previewSignature) return;
    validate(previewPayload);
  }, [previewPayload, previewSignature, selectedVariant, validate]);

  const variantPrice = selectedVariant?.price ?? product.price;
  const discountPercent = getDiscountPercent(variantPrice, product.offer_price);
  const hasOffer = discountPercent !== null;
  const activePrice = hasOffer && product.offer_price !== null && product.offer_price !== undefined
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
  }, [activePrice, product.id, product.name, selectedVariant]);
  const availableStock = selectedVariant?.available_stock;
  const isAvailable = availableStock === null || (availableStock ?? 0) > 0;
  const isLowStock =
    availableStock !== null && availableStock !== undefined && availableStock > 0 && availableStock <= 3;
  const mutationSignature = validateCart.variables
    ? getCartValidationSignature(validateCart.variables)
    : null;
  const mutationMatchesPreview =
    Boolean(previewSignature) && mutationSignature === previewSignature;
  const preview =
    mutationMatchesPreview && validateCart.isSuccess ? validateCart.data : undefined;

  const variantItems = variants.map((variant) => ({
    value: String(variant.id),
    label: getVariantLabel(variant),
  }));
  const deliveryZoneItems: Record<DeliveryZone, string> = {
    dhaka: "Dhaka",
    outside_dhaka: "Outside Dhaka",
  };

  const trackAddToCart = () => {
    if (!selectedVariant) return;
    trackMetaEvent("AddToCart", {
      content_type: "product",
      content_ids: [selectedVariant.sku],
      currency: "BDT",
      value: Number(activePrice),
      num_items: 1,
    });
  };

  const addToCart = () => {
    if (!selectedVariant || !isAvailable || !hydrated) return;
    add(selectedVariant.id);
    trackAddToCart();
    toast.success(`Added "${product.name}" to your cart.`);
  };

  const orderNow = () => {
    if (!selectedVariant || !isAvailable || !hydrated) return;
    add(selectedVariant.id);
    trackAddToCart();
    openCart();
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        {hasOffer ? (
          <>
            <p className="text-sm font-medium text-primary">Offer price</p>
            <p className="flex flex-wrap items-baseline gap-2">
              <span className="text-2xl font-bold">{formatMoney(product.offer_price ?? variantPrice)}</span>
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                {`${discountPercent}% off`}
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
      </div>

      <div className="space-y-2">
        <label htmlFor="product-variant" className="text-sm font-medium">
          Variant
        </label>
        <Select
          value={selectedVariantId !== null ? String(selectedVariantId) : null}
          items={variantItems}
          disabled={variants.length === 0}
          onValueChange={(value) => {
            if (value !== null) {
              setSelectedVariantId(Number(value));
            }
          }}
        >
          <SelectTrigger id="product-variant" className="min-h-11">
            <SelectValue placeholder="Choose an option" />
          </SelectTrigger>
          <SelectContent>
            {variantItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {selectedVariant ? (
        <p
          className={`text-sm ${
            !isAvailable ? "text-destructive" : isLowStock ? "font-medium text-amber-700" : "text-muted-foreground"
          }`}
          aria-live="polite"
        >
          {!isAvailable
            ? "Out of stock"
            : isLowStock
              ? `Only ${availableStock ?? 0} left`
              : "In stock"}
        </p>
      ) : null}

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

      <Button
        type="button"
        className="hidden min-h-12 w-full md:inline-flex"
        disabled={!selectedVariant || !isAvailable || !hydrated}
        onClick={addToCart}
      >
        Add to cart
      </Button>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <Button
          type="button"
          className="min-h-12 w-full"
          disabled={!selectedVariant || !isAvailable || !hydrated}
          onClick={orderNow}
        >
          Order now
        </Button>
      </div>
    </div>
  );
}
