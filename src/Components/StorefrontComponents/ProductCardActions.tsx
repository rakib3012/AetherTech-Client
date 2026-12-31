"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Eye, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { getDiscountPercent } from "@/Components/ProductDetailComponents/discountPercent";
import { Button, buttonVariants } from "@/Components/ui/button";
import { trackGa4Event } from "@/lib/analytics/ga4";
import { trackMetaEvent } from "@/lib/analytics/metaPixel";
import { apiFetch } from "@/lib/api/client";
import { useCartStore } from "@/lib/store/cartStore";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";
import { cn } from "@/lib/utils";

const PRODUCT_CACHE_TTL_MS = 60_000;
const SPINNER_DELAY_MS = 200;
const ADDED_CONFIRMATION_MS = 1_100;

interface CachedProductEntry {
  product: PublicProductDetail;
  expiresAt: number;
}

const productDetailCache = new Map<string, CachedProductEntry>();

function getCachedProduct(slug: string): PublicProductDetail | null {
  const entry = productDetailCache.get(slug);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    productDetailCache.delete(slug);
    return null;
  }
  return entry.product;
}

interface ProductCardActionsProps {
  slug: string;
  name: string;
  inStock: boolean;
}

function getVariantOptionSummary(options: Record<string, string>): string {
  return Object.values(options)
    .map((value) => {
      const cleaned = value.replace(/[_-]+/g, " ").trim();
      return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : "";
    })
    .filter(Boolean)
    .join(" / ");
}

export function ProductCardActions({
  slug,
  name,
  inStock,
}: ProductCardActionsProps) {
  const isPendingRef = useRef(false);
  const spinnerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showSpinner, setShowSpinner] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const productHref = `/products/${encodeURIComponent(slug)}`;

  useEffect(() => {
    return () => {
      if (spinnerTimerRef.current !== null) {
        clearTimeout(spinnerTimerRef.current);
      }
      if (addedTimerRef.current !== null) {
        clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  async function handleAddToCart() {
    if (!inStock || isPendingRef.current) return;

    isPendingRef.current = true;
    try {
      let product = getCachedProduct(slug);
      if (!product) {
        spinnerTimerRef.current = setTimeout(() => {
          setShowSpinner(true);
        }, SPINNER_DELAY_MS);

        product = await apiFetch<PublicProductDetail>(
          `/api/v1/products/${encodeURIComponent(slug)}`,
        );
        productDetailCache.set(slug, {
          product,
          expiresAt: Date.now() + PRODUCT_CACHE_TTL_MS,
        });
      }

      const orderableVariants = (product.variants ?? []).filter(
        (variant) =>
          variant.available_stock === null || variant.available_stock > 0,
      );

      const [variant] = orderableVariants;
      if (!variant) {
        toast.error(`${name} is currently out of stock.`);
        return;
      }

      useCartStore.getState().add(variant.id, 1);

      const variantPrice = variant.price ?? product.price;
      const hasOffer =
        getDiscountPercent(variantPrice, product.offer_price) !== null;
      const activePrice =
        hasOffer && product.offer_price !== null
          ? product.offer_price
          : variantPrice;

      trackMetaEvent("AddToCart", {
        content_type: "product",
        content_ids: [variant.sku],
        currency: "BDT",
        value: Number(activePrice),
        num_items: 1,
      });
      trackGa4Event("add_to_cart", {
        currency: "BDT",
        value: Number(activePrice),
        items: [
          {
            item_id: variant.sku,
            item_name: product.name,
            price: Number(activePrice),
            quantity: 1,
          },
        ],
      });

      const optionSummary = getVariantOptionSummary(variant.options);
      toast.success(
        optionSummary
          ? `Added "${name}" (${optionSummary}) to your cart.`
          : `Added "${name}" to your cart.`,
      );

      if (addedTimerRef.current !== null) {
        clearTimeout(addedTimerRef.current);
      }
      setJustAdded(true);
      addedTimerRef.current = setTimeout(() => {
        setJustAdded(false);
        addedTimerRef.current = null;
      }, ADDED_CONFIRMATION_MS);
    } catch {
      toast.error("Could not add this product to your cart. Please try again.");
    } finally {
      if (spinnerTimerRef.current !== null) {
        clearTimeout(spinnerTimerRef.current);
        spinnerTimerRef.current = null;
      }
      setShowSpinner(false);
      isPendingRef.current = false;
    }
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      <Button
        type="button"
        variant="default"
        size="sm"
        className="h-9 min-h-9 flex-1 min-w-0 whitespace-nowrap px-2 text-xs sm:h-10 sm:px-3 sm:text-sm"
        disabled={!inStock}
        aria-busy={showSpinner}
        onClick={handleAddToCart}
      >
        {showSpinner ? (
          <>
            <Loader2
              className="size-3.5 shrink-0 animate-spin sm:size-4"
              aria-hidden="true"
            />
            <span>Adding...</span>
          </>
        ) : justAdded ? (
          <>
            <Check className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
            <span>Added</span>
          </>
        ) : (
          <>
            <ShoppingCart
              className="size-3.5 shrink-0 sm:size-4"
              aria-hidden="true"
            />
            <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add to cart</span>
          </>
        )}
      </Button>
      <Link
        href={productHref}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "size-9 min-h-9 shrink-0 p-0 text-xs sm:h-10 sm:w-auto sm:px-3 sm:text-sm",
        )}
        aria-label={`View details for ${name}`}
      >
        <Eye className="size-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Details</span>
      </Link>
    </div>
  );
}
