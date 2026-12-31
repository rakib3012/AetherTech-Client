"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

import { Button } from "@/Components/ui/button";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import type {
  ProductListParams,
  PublicAttribute,
  PublicBrand,
  PublicCategoryNode,
  StorefrontSearchParams,
} from "@/lib/types/storefrontTypes";
import { SpecFilterInput } from "@/Components/StorefrontComponents/SpecFilterInput";

const ALL_SENTINEL = "__all__";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popular", label: "Popular" },
];

export interface ProductFiltersProps {
  action: string;
  categories: PublicCategoryNode[];
  brands: PublicBrand[];
  attributes: PublicAttribute[];
  params: ProductListParams;
  total?: number;
  showSort?: boolean;
  lockedCategoryId?: number;
  lockedBrandId?: number;
  searchField?: "search" | "q";
  searchValue?: string;
  lockOffer?: boolean;
  onApplied?: () => void;
  idPrefix?: string;
}

function countActiveFilters({
  params,
  lockedCategoryId,
  lockedBrandId,
  lockOffer,
}: {
  params: ProductListParams;
  lockedCategoryId?: number;
  lockedBrandId?: number;
  lockOffer?: boolean;
}): number {
  let count = 0;
  if (!lockedCategoryId && params.category_id) count += 1;
  if (!lockedBrandId && params.brand_id) count += 1;
  if (params.price_min) count += 1;
  if (params.price_max) count += 1;
  if (params.in_stock === true) count += 1;
  if (!lockOffer && params.offer === true) count += 1;
  count += params.spec?.length ?? 0;
  return count;
}

function buildResetHref(
  action: string,
  searchField: "search" | "q",
  searchValue?: string,
): string {
  if (!searchValue) return action;
  const query = new URLSearchParams();
  query.set(searchField, searchValue);
  return `${action}?${query.toString()}`;
}

function buildUrlFromForm(
  action: string,
  form: HTMLFormElement,
  sortOverride?: string,
): string {
  const formData = new FormData(form);
  const query = new URLSearchParams();
  for (const [key, rawValue] of formData.entries()) {
    if (typeof rawValue !== "string") continue;
    if (sortOverride !== undefined && key === "sort") continue;
    const trimmed = rawValue.trim();
    if (!trimmed) continue;
    query.append(key, trimmed);
  }
  if (sortOverride !== undefined && sortOverride !== "newest") {
    query.set("sort", sortOverride);
  }
  const qs = query.toString();
  return qs ? `${action}?${qs}` : action;
}

function FilterSelect({
  id,
  name,
  initialValue,
  options,
  omitValue,
}: {
  id: string;
  name: string;
  initialValue: string;
  options: Array<{ value: string; label: string }>;
  omitValue?: string;
}) {
  const [value, setValue] = useState(initialValue);
  const shouldOmit = omitValue !== undefined && value === omitValue;

  return (
    <>
      <Select
        value={value}
        items={options}
        onValueChange={(nextValue) => {
          if (nextValue !== null) {
            setValue(nextValue);
          }
        }}
      >
        <SelectTrigger id={id} className="h-11 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <input
        type="hidden"
        name={name}
        value={shouldOmit ? "" : value}
        disabled={shouldOmit}
      />
    </>
  );
}

function flattenCategories(
  categories: PublicCategoryNode[],
  depth = 0,
): Array<{ category: PublicCategoryNode; depth: number }> {
  return categories.flatMap((category) => [
    { category, depth },
    ...flattenCategories(category.children ?? [], depth + 1),
  ]);
}

function getSpecValue(specs: string[] | null | undefined, key: string): string {
  const prefix = `${key}:`;
  const match = specs?.find((spec) => spec.startsWith(prefix));
  return match?.slice(prefix.length) ?? "";
}

export function ProductFilters({
  action,
  categories,
  brands,
  attributes,
  params,
  total,
  showSort = false,
  lockedCategoryId,
  lockedBrandId,
  searchField = "search",
  searchValue,
  lockOffer = false,
  onApplied,
  idPrefix = "desktop",
}: ProductFiltersProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const categoryOptions = flattenCategories(categories);
  const specs = params.spec ?? [];
  const currentSort = params.sort ?? "newest";
  const activeCount = countActiveFilters({
    params,
    lockedCategoryId,
    lockedBrandId,
    lockOffer,
  });
  const categorySelectOptions = [
    { value: ALL_SENTINEL, label: "All categories" },
    ...categoryOptions.map(({ category, depth }) => ({
      value: String(category.id),
      label: `${"— ".repeat(depth)}${category.name}`,
    })),
  ];
  const brandSelectOptions = [
    { value: ALL_SENTINEL, label: "All brands" },
    ...brands.map((brand) => ({
      value: String(brand.id),
      label: brand.name,
    })),
  ];
  const initialCategoryValue = params.category_id
    ? String(params.category_id)
    : ALL_SENTINEL;
  const initialBrandValue = params.brand_id
    ? String(params.brand_id)
    : ALL_SENTINEL;

  function navigateFromForm(closeDrawer: boolean, sortOverride?: string) {
    const form = formRef.current;
    if (!form) return;
    router.push(buildUrlFromForm(action, form, sortOverride));
    if (closeDrawer) {
      onApplied?.();
    }
  }

  return (
    <form
      ref={formRef}
      action={action}
      method="get"
      onSubmit={(event) => {
        event.preventDefault();
        navigateFromForm(true);
      }}
      className="space-y-4 rounded-xl border border-border bg-card p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="text-base font-semibold">Filters</h2>
          {total !== undefined ? (
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {`${total} ${total === 1 ? "product" : "products"}`}
            </span>
          ) : null}
        </div>
        {activeCount > 0 ? (
          <Link
            href={buildResetHref(action, searchField, searchValue)}
            onClick={() => onApplied?.()}
            className="text-xs font-medium text-primary hover:underline"
          >
            Reset ({activeCount})
          </Link>
        ) : null}
      </div>

      {params.sort && params.sort !== "newest" ? (
        <input type="hidden" name="sort" value={params.sort} />
      ) : null}

      {searchValue !== undefined ? (
        <input type="hidden" name={searchField} value={searchValue} />
      ) : searchField === "search" && params.search ? (
        <label
          className="block space-y-1.5 text-sm font-medium"
          htmlFor={`${idPrefix}-catalog-search`}
        >
          Search products
          <input
            id={`${idPrefix}-catalog-search`}
            name="search"
            defaultValue={params.search}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      ) : null}

      {lockedCategoryId ? (
        <input type="hidden" name="category_id" value={lockedCategoryId} />
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-filter-category`} className="text-sm font-medium">
            Category
          </Label>
          <FilterSelect
            key={initialCategoryValue}
            id={`${idPrefix}-filter-category`}
            name="category_id"
            initialValue={initialCategoryValue}
            options={categorySelectOptions}
            omitValue={ALL_SENTINEL}
          />
        </div>
      )}

      {lockedBrandId ? (
        <input type="hidden" name="brand_id" value={lockedBrandId} />
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-filter-brand`} className="text-sm font-medium">
            Brand
          </Label>
          <FilterSelect
            key={initialBrandValue}
            id={`${idPrefix}-filter-brand`}
            name="brand_id"
            initialValue={initialBrandValue}
            options={brandSelectOptions}
            omitValue={ALL_SENTINEL}
          />
        </div>
      )}

      {showSort ? (
        <div className="space-y-1.5">
          <Label htmlFor={`${idPrefix}-filter-sort`} className="text-sm font-medium">
            Sort by
          </Label>
          <Select
            value={currentSort}
            items={SORT_OPTIONS}
            onValueChange={(nextSort) => {
              if (!nextSort) return;
              navigateFromForm(false, nextSort);
            }}
          >
            <SelectTrigger id={`${idPrefix}-filter-sort`} className="h-11 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-2.5">
        <label
          className="block space-y-1.5 text-sm font-medium"
          htmlFor={`${idPrefix}-price-min`}
        >
          Min price
          <input
            id={`${idPrefix}-price-min`}
            name="price_min"
            type="number"
            min="0"
            step="0.01"
            placeholder="৳ Min"
            defaultValue={params.price_min ?? ""}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
        <label
          className="block space-y-1.5 text-sm font-medium"
          htmlFor={`${idPrefix}-price-max`}
        >
          Max price
          <input
            id={`${idPrefix}-price-max`}
            name="price_max"
            type="number"
            min="0"
            step="0.01"
            placeholder="৳ Max"
            defaultValue={params.price_max ?? ""}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      </div>

      {attributes.length > 0 ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Specifications</legend>
          {attributes.map((attribute) => {
            const value = getSpecValue(specs, attribute.key);
            const hasSelectOptions =
              Boolean(attribute.options?.length) || attribute.type === "boolean";
            const initialSpecValue = value
              ? `${attribute.key}:${value}`
              : ALL_SENTINEL;
            const specOptions = hasSelectOptions
              ? [
                  { value: ALL_SENTINEL, label: "All options" },
                  ...(attribute.options?.length
                    ? attribute.options.map((option) => ({
                        value: `${attribute.key}:${option}`,
                        label: option,
                      }))
                    : [
                        {
                          value: `${attribute.key}:true`,
                          label: "Yes",
                        },
                        {
                          value: `${attribute.key}:false`,
                          label: "No",
                        },
                      ]),
                ]
              : [];

            return (
              <div key={attribute.id} className="space-y-1.5">
                <Label
                  htmlFor={`${idPrefix}-spec-${attribute.id}`}
                  className="text-sm font-medium"
                >
                  {attribute.label}
                </Label>
                {hasSelectOptions ? (
                  <FilterSelect
                    key={initialSpecValue}
                    id={`${idPrefix}-spec-${attribute.id}`}
                    name="spec"
                    initialValue={initialSpecValue}
                    options={specOptions}
                    omitValue={ALL_SENTINEL}
                  />
                ) : (
                  <SpecFilterInput
                    id={`${idPrefix}-spec-${attribute.id}`}
                    attributeKey={attribute.key}
                    type={attribute.type === "number" ? "number" : "text"}
                    value={value}
                    className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  />
                )}
              </div>
            );
          })}
        </fieldset>
      ) : params.category_id ? (
        <p className="text-xs text-muted-foreground">
          Choose a category to filter by specifications.
        </p>
      ) : null}

      <div className="space-y-1 border-t border-border/60 pt-3">
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm">
          <input
            key={`in-stock-${String(params.in_stock)}`}
            type="checkbox"
            name="in_stock"
            value="true"
            defaultChecked={params.in_stock === true}
            onChange={() => navigateFromForm(false)}
            className="size-4 rounded accent-primary"
          />
          In stock
        </label>

        {lockOffer ? (
          <input type="hidden" name="offer" value="true" />
        ) : (
          <label className="flex min-h-9 cursor-pointer items-center gap-2.5 text-sm">
            <input
              key={`offer-${String(params.offer)}`}
              type="checkbox"
              name="offer"
              value="true"
              defaultChecked={params.offer === true}
              onChange={() => navigateFromForm(false)}
              className="size-4 rounded accent-primary"
            />
            On offer
          </label>
        )}
      </div>

      <button
        type="submit"
        className="min-h-10 w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        Apply filters
      </button>
    </form>
  );
}

export function ProductListingToolbar({
  total,
  searchParams,
  filterProps,
}: {
  total: number;
  searchParams: StorefrontSearchParams;
  filterProps: Omit<ProductFiltersProps, "onApplied" | "idPrefix">;
}) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const currentSort = filterProps.params.sort ?? "newest";
  const activeFilterCount = countActiveFilters({
    params: filterProps.params,
    lockedCategoryId: filterProps.lockedCategoryId,
    lockedBrandId: filterProps.lockedBrandId,
    lockOffer: filterProps.lockOffer,
  });

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  function handleSortChange(nextSort: string | null) {
    if (!nextSort) return;
    const query = new URLSearchParams();
    for (const [key, rawValue] of Object.entries(searchParams)) {
      if (key === "sort" || key === "page" || rawValue === undefined) continue;
      for (const value of Array.isArray(rawValue) ? rawValue : [rawValue]) {
        if (value !== "") query.append(key, value);
      }
    }
    if (nextSort !== "newest") {
      query.set("sort", nextSort);
    }
    const qs = query.toString();
    router.push(qs ? `${filterProps.action}?${qs}` : filterProps.action);
  }

  return (
    <>
      <div className="space-y-2 lg:hidden">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card/60 px-3 py-2 sm:px-4 sm:py-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 shrink-0 gap-1.5"
            aria-expanded={drawerOpen}
            aria-controls="mobile-filters-drawer"
            onClick={() => setDrawerOpen(true)}
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 ? (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-semibold leading-none text-primary-foreground">
                {activeFilterCount}
              </span>
            ) : null}
          </Button>

          <div className="flex items-center gap-2">
            <Label
              htmlFor="listing-sort-select"
              className="hidden text-xs font-medium text-muted-foreground sm:inline"
            >
              Sort by
            </Label>
            <Select
              value={currentSort}
              items={SORT_OPTIONS}
              onValueChange={handleSortChange}
            >
              <SelectTrigger
                id="listing-sort-select"
                aria-label="Sort products"
                className="h-9 w-[155px] text-xs sm:w-[190px] sm:text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <p
          className="px-1 text-xs text-muted-foreground"
          aria-live="polite"
        >
          {`${total} ${total === 1 ? "product" : "products"}`}
        </p>
      </div>

      {drawerOpen ? (
        <div
          id="mobile-filters-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Filter products"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <button
            type="button"
            aria-label="Close filters"
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-background shadow-xl">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <span className="text-base font-semibold">Filters</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close filters"
                onClick={() => setDrawerOpen(false)}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <ProductFilters
                {...filterProps}
                idPrefix="mobile"
                onApplied={() => setDrawerOpen(false)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
