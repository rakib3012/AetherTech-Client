import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";

import { Badge } from "@/Components/ui/badge";
import { resolveMediaUrl } from "@/lib/api/media";
import type { ProductCard as ProductCardData } from "@/lib/types/storefrontTypes";
import { formatMoney } from "./formatMoney";
import { ProductCardActions } from "./ProductCardActions";

function getStockStatus(product: ProductCardData): {
  dotClassName: string;
  textClassName: string;
  label: string;
} {
  if (!product.in_stock) {
    return {
      dotClassName: "bg-destructive/80",
      textClassName: "text-muted-foreground",
      label: "Out of stock",
    };
  }

  if (
    product.available_stock !== null &&
    product.available_stock > 0 &&
    product.available_stock <= 3
  ) {
    return {
      dotClassName: "bg-amber-500",
      textClassName: "font-medium text-amber-700 dark:text-amber-400",
      label: `Only ${product.available_stock} left`,
    };
  }

  return {
    dotClassName: "bg-emerald-500",
    textClassName: "text-muted-foreground",
    label:
      product.available_stock === null
        ? "In stock"
        : `${product.available_stock} available`,
  };
}

export function ProductCard({
  product,
  priority = false,
}: {
  product: ProductCardData;
  priority?: boolean;
}) {
  const productHref = `/products/${encodeURIComponent(product.slug)}`;
  const stockStatus = getStockStatus(product);
  const imageUrl = resolveMediaUrl(product.primary_image_url);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-200 hover:border-primary/40 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-muted/40">
        <Link
          href={productHref}
          className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={product.name}
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              loading={priority ? "eager" : undefined}
              unoptimized={imageUrl.startsWith("/media/")}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain p-2 transition-transform duration-300 group-hover:scale-105 sm:p-3"
            />
          ) : (
            <div
              className="flex h-full flex-col items-center justify-center gap-2 px-4 text-center text-muted-foreground"
              role="img"
              aria-label="Product image unavailable"
            >
              <ImageOff
                className="size-8 stroke-[1.5] text-muted-foreground/60"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-muted-foreground/80">
                Image unavailable
              </span>
            </div>
          )}
        </Link>
        {product.badge ? (
          <Badge
            className={
              product.badge.type === "discount"
                ? "pointer-events-none absolute left-2 top-2 border-transparent bg-rose-600 text-[10px] text-white shadow-xs sm:left-3 sm:top-3 sm:text-xs dark:bg-rose-500"
                : "pointer-events-none absolute left-2 top-2 text-[10px] shadow-xs sm:left-3 sm:top-3 sm:text-xs"
            }
          >
            {product.badge.label}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-2.5 sm:gap-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-8 text-xs font-medium leading-4 sm:min-h-10 sm:text-sm sm:leading-5">
          <Link
            href={productHref}
            className="rounded-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
        </h3>

        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 sm:gap-x-2">
          {product.offer_price ? (
            <>
              <span className="text-sm font-bold tracking-tight text-foreground sm:text-base">
                {formatMoney(product.offer_price)}
              </span>
              <del className="text-[11px] text-muted-foreground sm:text-xs">
                <span className="sr-only">Original price: </span>
                {formatMoney(product.price)}
              </del>
            </>
          ) : (
            <span className="text-sm font-bold tracking-tight text-foreground sm:text-base">
              {formatMoney(product.price)}
            </span>
          )}
        </div>

        <p
          className={`flex items-center gap-1.5 text-[11px] sm:text-xs ${stockStatus.textClassName}`}
          aria-live="polite"
        >
          <span
            className={`size-1.5 shrink-0 rounded-full ${stockStatus.dotClassName}`}
            aria-hidden="true"
          />
          <span>{stockStatus.label}</span>
        </p>

        <div className="mt-auto border-t border-border/60 pt-2 sm:pt-3">
          <ProductCardActions
            slug={product.slug}
            name={product.name}
            inStock={product.in_stock}
          />
        </div>
      </div>
    </article>
  );
}
