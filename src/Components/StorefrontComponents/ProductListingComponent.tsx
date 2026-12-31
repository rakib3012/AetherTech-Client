import Image from "next/image";
import Link from "next/link";

import {
  ProductFilters,
  ProductListingToolbar,
} from "@/Components/StorefrontComponents/ProductFilters";
import { ProductGrid } from "@/Components/StorefrontComponents/ProductGrid";
import {
  StorefrontBreadcrumbs,
  type BreadcrumbItem,
} from "@/Components/StorefrontComponents/StorefrontBreadcrumbs";
import type {
  ProductListParams,
  ProductListResponse,
  PublicAttribute,
  PublicBrand,
  PublicCategoryNode,
  StorefrontSearchParams,
} from "@/lib/types/storefrontTypes";

function firstParam(
  params: StorefrontSearchParams,
  key: string,
): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function positiveInteger(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function validSort(value: string | undefined): ProductListParams["sort"] {
  if (
    value === "newest" ||
    value === "price_asc" ||
    value === "price_desc" ||
    value === "popular"
  ) {
    return value;
  }
  return "newest";
}

function validFlag(value: string | undefined): boolean | undefined {
  if (value === "true") return true;
  if (value === "false") return false;
  return undefined;
}

export function parseProductListParams(
  searchParams: StorefrontSearchParams,
  overrides: Partial<ProductListParams> = {},
): ProductListParams {
  const rawSearch =
    firstParam(searchParams, "q") ?? firstParam(searchParams, "search");
  const rawSpecs = searchParams.spec;
  const specs = [
    ...(Array.isArray(rawSpecs) ? rawSpecs : rawSpecs ? [rawSpecs] : []),
    ...Object.entries(searchParams).flatMap(([key, value]) => {
      const match = /^spec\[([^\]]+)\]$/.exec(key);
      if (!match || value === undefined) return [];
      return (Array.isArray(value) ? value : [value])
        .filter((specValue) => specValue !== "")
        .map((specValue) => `${match[1]}:${specValue}`);
    }),
  ];
  const params: ProductListParams = {
    page: positiveInteger(firstParam(searchParams, "page")) ?? 1,
    page_size: 20,
    search: rawSearch?.trim() || undefined,
    category_id: positiveInteger(firstParam(searchParams, "category_id")),
    brand_id: positiveInteger(firstParam(searchParams, "brand_id")),
    price_min: firstParam(searchParams, "price_min") || undefined,
    price_max: firstParam(searchParams, "price_max") || undefined,
    spec: specs.length > 0 ? specs : undefined,
    in_stock: validFlag(firstParam(searchParams, "in_stock")),
    offer: validFlag(firstParam(searchParams, "offer")),
    sort: validSort(firstParam(searchParams, "sort")),
  };
  return { ...params, ...overrides };
}

export function buildPaginationHref(
  basePath: string,
  searchParams: StorefrontSearchParams,
  page: number,
): string {
  const query = new URLSearchParams();
  for (const [key, rawValue] of Object.entries(searchParams)) {
    if (key === "page" || rawValue === undefined) continue;
    for (const value of Array.isArray(rawValue) ? rawValue : [rawValue]) {
      query.append(key, value);
    }
  }
  query.set("page", String(page));
  return `${basePath}?${query.toString()}`;
}

export function ProductListingComponent({
  title,
  description,
  basePath,
  data,
  params,
  searchParams,
  categories,
  brands,
  attributes,
  breadcrumbs,
  lockedCategoryId,
  lockedBrandId,
  searchField = "search",
  searchValue,
  lockOffer = false,
  bannerUrl,
}: {
  title: string;
  description: string;
  basePath: string;
  data: ProductListResponse;
  params: ProductListParams;
  searchParams: StorefrontSearchParams;
  categories: PublicCategoryNode[];
  brands: PublicBrand[];
  attributes: PublicAttribute[];
  breadcrumbs: BreadcrumbItem[];
  lockedCategoryId?: number;
  lockedBrandId?: number;
  searchField?: "search" | "q";
  searchValue?: string;
  lockOffer?: boolean;
  bannerUrl?: string | null;
}) {
  const pageCount = Math.max(1, Math.ceil(data.total / data.page_size));

  return (
    <section className="py-3 sm:space-y-6 sm:py-8">
      <div className="sr-only sm:not-sr-only">
        <StorefrontBreadcrumbs items={breadcrumbs} />
      </div>
      {bannerUrl ? (
        <div className="relative mb-3 aspect-[16/5] overflow-hidden rounded-xl bg-muted sm:mb-0">
          <Image
            src={bannerUrl}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover"
          />
        </div>
      ) : null}
      <header className="sr-only space-y-2 sm:not-sr-only md:pb-4">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(240px,280px)_minmax(0,1fr)]">
        <aside
          aria-label="Filters"
          className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1"
        >
          <ProductFilters
            action={basePath}
            categories={categories}
            brands={brands}
            attributes={attributes}
            params={params}
            total={data.total}
            showSort
            lockedCategoryId={lockedCategoryId}
            lockedBrandId={lockedBrandId}
            searchField={searchField}
            searchValue={searchValue}
            lockOffer={lockOffer}
          />
        </aside>

        <div className="min-w-0 space-y-4 lg:space-y-0">
          <ProductListingToolbar
            total={data.total}
            searchParams={searchParams}
            filterProps={{
              action: basePath,
              categories,
              brands,
              attributes,
              params,
              lockedCategoryId,
              lockedBrandId,
              searchField,
              searchValue,
              lockOffer,
            }}
          />
          <ProductGrid products={data.items} columns={3} />
          {pageCount > 1 ? (
            <nav
              aria-label="Product pages"
              className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 lg:mt-4"
            >
              <span className="text-sm text-muted-foreground">
                Page {data.page} of {pageCount}
              </span>
              <div className="flex gap-2">
                {data.page > 1 ? (
                  <Link
                    href={buildPaginationHref(
                      basePath,
                      searchParams,
                      data.page - 1,
                    )}
                    className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted"
                  >
                    Previous
                  </Link>
                ) : null}
                {data.page < pageCount ? (
                  <Link
                    href={buildPaginationHref(
                      basePath,
                      searchParams,
                      data.page + 1,
                    )}
                    className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium hover:bg-muted"
                  >
                    Next
                  </Link>
                ) : null}
              </div>
            </nav>
          ) : null}
        </div>
      </div>
    </section>
  );
}
