"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/Components/ui/button";
import { apiFetch } from "@/lib/api/client";
import { en } from "@/lib/i18n/en";
import { useCartStore } from "@/lib/store/cartStore";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";
import { cn } from "@/lib/utils";

interface ProductCardActionsProps {
  slug: string;
  name: string;
  inStock: boolean;
}

export function ProductCardActions({
  slug,
  name,
  inStock,
}: ProductCardActionsProps) {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const productHref = `/products/${encodeURIComponent(slug)}`;

  async function handleAddToCart() {
    if (!inStock || isAdding) return;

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
    <div className="flex items-center gap-2">
      <Button
        type="button"
        variant="default"
        size="sm"
        className="h-9 min-h-9 flex-1 min-w-0 px-2.5 text-xs sm:text-sm"
        disabled={!inStock || isAdding}
        onClick={handleAddToCart}
      >
        {isAdding ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <ShoppingCart className="size-4" aria-hidden="true" />
        )}
        <span className="truncate">
          {isAdding ? "Adding..." : en.productDetail.addToCart}
        </span>
      </Button>
      <Link
        href={productHref}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-9 min-h-9 shrink-0 px-2.5 text-xs sm:text-sm",
        )}
        aria-label={`View details for ${name}`}
      >
        <Eye className="size-4" aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Details</span>
      </Link>
    </div>
  );
}
