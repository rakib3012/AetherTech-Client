import Link from "next/link";

import { StorefrontBreadcrumbs } from "@/Components/StorefrontComponents/StorefrontBreadcrumbs";
import { JsonLd } from "@/Components/seo/JsonLd";
import { ProductGallery } from "@/Components/ProductDetailComponents/ProductGallery";
import { ProductPurchasePanel } from "@/Components/ProductDetailComponents/ProductPurchasePanel";
import { getSiteUrl } from "@/lib/api/env";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";

function getSpecValue(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }
  return JSON.stringify(value);
}

function formatSpecKey(key: string): string {
  return key
    .replace(/[_-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getProductJsonLd(product: PublicProductDetail): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const productUrl = new URL(`/products/${encodeURIComponent(product.slug)}`, siteUrl).toString();
  const offers = (product.variants ?? []).map((variant) => ({
    "@type": "Offer",
    sku: variant.sku,
    price: product.offer_price ?? variant.price,
    priceCurrency: "BDT",
    availability:
      variant.available_stock === null || variant.available_stock > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    url: productUrl,
  }));
  const images = (product.images ?? []).map((image) => image.url);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: productUrl,
    ...(product.short_description || product.description
      ? { description: product.short_description ?? product.description }
      : {}),
    ...(images.length > 0 ? { image: images } : {}),
    ...(product.category_name ? { category: product.category_name } : {}),
    ...(product.brand_name
      ? { brand: { "@type": "Brand", name: product.brand_name } }
      : {}),
    ...(offers.length > 0 ? { offers } : {}),
  };
}

export function ProductDetailComponent({
  product,
  categorySlug,
}: {
  product: PublicProductDetail;
  categorySlug?: string | null;
}) {
  const images = [...(product.images ?? [])].sort((a, b) => a.position - b.position);
  const specifications = Object.entries(product.specs)
    .map(([name, value]) => ({ name, value: getSpecValue(value) }))
    .filter((entry): entry is { name: string; value: string } => entry.value !== null);
  const warranty = [
    product.warranty_type,
    product.warranty_months ? `${product.warranty_months} months` : null,
  ].filter(Boolean);

  return (
    <>
      <StorefrontBreadcrumbs
        items={[
          { label: "Shop", href: "/shop" },
          ...(categorySlug && product.category_name
            ? [
                {
                  label: product.category_name,
                  href: `/categories/${encodeURIComponent(categorySlug)}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />
      <article className="space-y-8 pb-24 pt-2 md:pb-10">
        <div className="grid gap-8 md:grid-cols-2 md:gap-10">
          <ProductGallery images={images} productName={product.name} />
          <section className="space-y-5">
            <div className="space-y-2">
              <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                {product.brand_name ? <span>{product.brand_name}</span> : null}
                {product.brand_name && product.category_name ? (
                  <span aria-hidden="true">·</span>
                ) : null}
                {product.category_name ? (
                  categorySlug ? (
                    <Link
                      href={`/categories/${encodeURIComponent(categorySlug)}`}
                      className="font-medium text-primary/90 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {product.category_name}
                    </Link>
                  ) : (
                    <span>{product.category_name}</span>
                  )
                ) : null}
              </p>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.name}</h1>
              {product.short_description ? (
                <p className="text-sm leading-6 text-muted-foreground">
                  {product.short_description}
                </p>
              ) : null}
            </div>
            <ProductPurchasePanel product={product} />
          </section>
        </div>

        {product.description ? (
          <section className="w-full space-y-3 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">Product description</h2>
            <p className="max-w-3xl whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {product.description}
            </p>
          </section>
        ) : null}

        <section className="w-full space-y-3 border-t border-border pt-6">
          <h2 className="text-xl font-semibold">Specifications</h2>
          {specifications.length > 0 ? (
            <dl className="divide-y divide-border rounded-lg border border-border">
              {specifications.map(({ name, value }) => (
                <div
                  key={name}
                  className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(10rem,1fr)_2fr] sm:gap-4"
                >
                  <dt className="text-sm font-medium">{formatSpecKey(name)}</dt>
                  <dd className="break-words text-sm text-muted-foreground">{value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Specifications are not available.</p>
          )}
        </section>

        {warranty.length > 0 ? (
          <section className="w-full space-y-2 border-t border-border pt-6">
            <h2 className="text-xl font-semibold">Warranty</h2>
            <p className="text-sm text-muted-foreground">{warranty.join(" · ")}</p>
          </section>
        ) : null}
      </article>
      <JsonLd data={getProductJsonLd(product)} />
    </>
  );
}
