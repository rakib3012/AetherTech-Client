"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Loader2, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/Components/ui/button";
import { apiFetch } from "@/lib/api/client";
import { useCartStore } from "@/lib/store/cartStore";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";
import { cn } from "@/lib/utils";

interface ProductCardActionsProps {
  slug: string;
  name: string;
  inStock: boolean;
  hasMultipleVariants?: boolean;
}

export function ProductCardActions({
  slug,
  name,
  inStock,
  hasMultipleVariants = false,
}: ProductCardActionsProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const [requiresOptions, setRequiresOptions] = useState(hasMultipleVariants);
  const productHref = `/products/${encodeURIComponent(slug)}`;

  async function handleAddToCart() {
    if (!inStock || isAdding) return;

    if (requiresOptions) {
      router.push(productHref);
      return;
    }

    setIsAdding(true);
    try {
      const product = await apiFetch<PublicProductDetail>(
        `/api/v1/products/${encodeURIComponent(slug)}`,
      );

      const orderableVariants = (product.variants ?? []).filter(
        (variant) =>
          variant.available_stock === null || variant.available_stock > 0,
      );

      if (orderableVariants.length === 0) {
        toast.error(`${name} is currently out of stock.`);
        return;
      }

      if (orderableVariants.length > 1) {
        setRequiresOptions(true);
        router.push(productHref);
        return;
      }

      const [variant] = orderableVariants;
      useCartStore.getState().add(variant.id, 1);
      toast.success(`Added "${name}" to your cart.`);
    } catch {
      toast.error("Could not add this product to your cart. Please try again.");
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {requiresOptions && inStock ? (
        <Link
          href={productHref}
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "h-9 min-h-9 flex-1 min-w-0 whitespace-nowrap px-2 text-xs sm:h-10 sm:px-3 sm:text-sm",
          )}
        >
          <SlidersHorizontal className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
          <span className="sm:hidden">Options</span>
          <span className="hidden sm:inline">Select options</span>
        </Link>
      ) : (
        <Button
          type="button"
          variant="default"
          size="sm"
          className="h-9 min-h-9 flex-1 min-w-0 whitespace-nowrap px-2 text-xs sm:h-10 sm:px-3 sm:text-sm"
          disabled={!inStock || isAdding}
          onClick={handleAddToCart}
        >
          {isAdding ? (
            <Loader2 className="size-3.5 shrink-0 animate-spin sm:size-4" aria-hidden="true" />
          ) : (
            <ShoppingCart className="size-3.5 shrink-0 sm:size-4" aria-hidden="true" />
          )}
          {isAdding ? (
            <span>Adding...</span>
          ) : (
            <>
              <span className="sm:hidden">Add</span>
              <span className="hidden sm:inline">Add to cart</span>
            </>
          )}
        </Button>
      )}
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
