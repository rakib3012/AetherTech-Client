import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/Components/ui/badge";
import { en } from "@/lib/i18n/en";
import type { ProductCard as ProductCardData } from "@/lib/types/storefrontTypes";
import { formatMoney } from "./formatMoney";

export function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative aspect-square bg-muted/40">
        <Link
          href={`/products/${encodeURIComponent(product.slug)}`}
          className="absolute inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={product.name}
        >
          {product.primary_image_url ? (
            <Image
              src={product.primary_image_url}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-contain p-3"
            />
          ) : (
            <span
              className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground"
              role="img"
              aria-label={en.catalog.noImage}
            >
              {en.catalog.imageUnavailable}
            </span>
          )}
        </Link>
        {product.badge ? (
          <Badge className="absolute left-3 top-3">{product.badge.label}</Badge>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-3 sm:p-4">
        <h3 className="line-clamp-2 min-h-10 text-sm font-medium leading-5 sm:text-base">
          <Link
            href={`/products/${encodeURIComponent(product.slug)}`}
            className="rounded-sm hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
          {product.name}
          </Link>
        </h3>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {product.offer_price ? (
            <>
              <span className="font-semibold text-foreground">
                {formatMoney(product.offer_price)}
              </span>
              <del className="text-sm text-muted-foreground">
                <span className="sr-only">{en.catalog.originalPrice}: </span>
                {formatMoney(product.price)}
              </del>
            </>
          ) : (
            <span className="font-semibold text-foreground">{formatMoney(product.price)}</span>
          )}
        </div>
        <p className="mt-auto text-xs text-muted-foreground" aria-live="polite">
          {product.in_stock
            ? product.available_stock === null
              ? en.catalog.inStockLabel
              : en.catalog.availableStock(product.available_stock)
            : en.catalog.outOfStock}
        </p>
      </div>
    </article>
  );
}
