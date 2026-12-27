"use client";

import { useState } from "react";

import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { en } from "@/lib/i18n/en";
import type {
  ProductListParams,
  PublicAttribute,
  PublicBrand,
  PublicCategoryNode,
} from "@/lib/types/storefrontTypes";
import { SpecFilterInput } from "@/Components/StorefrontComponents/SpecFilterInput";

const ALL_SENTINEL = "__all__";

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
        <SelectTrigger id={id} className="h-11 text-base">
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
  lockedCategoryId,
  lockedBrandId,
  searchField = "search",
  searchValue,
  lockOffer = false,
}: {
  action: string;
  categories: PublicCategoryNode[];
  brands: PublicBrand[];
  attributes: PublicAttribute[];
  params: ProductListParams;
  lockedCategoryId?: number;
  lockedBrandId?: number;
  searchField?: "search" | "q";
  searchValue?: string;
  lockOffer?: boolean;
}) {
  const categoryOptions = flattenCategories(categories);
  const specs = params.spec ?? [];
  const categorySelectOptions = [
    { value: ALL_SENTINEL, label: en.catalog.allCategories },
    ...categoryOptions.map(({ category, depth }) => ({
      value: String(category.id),
      label: `${"— ".repeat(depth)}${category.name}`,
    })),
  ];
  const brandSelectOptions = [
    { value: ALL_SENTINEL, label: en.catalog.allBrands },
    ...brands.map((brand) => ({
      value: String(brand.id),
      label: brand.name,
    })),
  ];
  const sortSelectOptions = [
    { value: "newest", label: en.catalog.newest },
    { value: "price_asc", label: en.catalog.priceLowHigh },
    { value: "price_desc", label: en.catalog.priceHighLow },
    { value: "popular", label: en.catalog.popular },
  ];
  const initialCategoryValue = params.category_id
    ? String(params.category_id)
    : ALL_SENTINEL;
  const initialBrandValue = params.brand_id
    ? String(params.brand_id)
    : ALL_SENTINEL;
  const initialSortValue = params.sort ?? "newest";

  return (
    <form
      action={action}
      method="get"
      className="space-y-5 rounded-xl border border-border bg-card p-4"
    >
      <h2 className="text-lg font-semibold">{en.catalog.filters}</h2>

      {searchValue !== undefined ? (
        <input type="hidden" name={searchField} value={searchValue} />
      ) : searchField === "search" && params.search ? (
        <label className="block space-y-1.5 text-sm font-medium" htmlFor="catalog-search">
          {en.nav.searchLabel}
          <input
            id="catalog-search"
            name="search"
            defaultValue={params.search}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </label>
      ) : null}

      {lockedCategoryId ? (
        <input type="hidden" name="category_id" value={lockedCategoryId} />
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="filter-category" className="text-sm font-medium">
            {en.catalog.category}
          </Label>
          <FilterSelect
            key={initialCategoryValue}
            id="filter-category"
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
          <Label htmlFor="filter-brand" className="text-sm font-medium">
            {en.catalog.brand}
          </Label>
          <FilterSelect
            key={initialBrandValue}
            id="filter-brand"
            name="brand_id"
            initialValue={initialBrandValue}
            options={brandSelectOptions}
            omitValue={ALL_SENTINEL}
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <label className="block space-y-1.5 text-sm font-medium" htmlFor="price-min">
          {en.catalog.minPrice}
          <input
            id="price-min"
            name="price_min"
            type="number"
            min="0"
            step="0.01"
            defaultValue={params.price_min ?? ""}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
          />
        </label>
        <label className="block space-y-1.5 text-sm font-medium" htmlFor="price-max">
          {en.catalog.maxPrice}
          <input
            id="price-max"
            name="price_max"
            type="number"
            min="0"
            step="0.01"
            defaultValue={params.price_max ?? ""}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
          />
        </label>
      </div>

      {attributes.length > 0 ? (
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">{en.catalog.specifications}</legend>
          {attributes.map((attribute) => {
            const value = getSpecValue(specs, attribute.key);
            const hasSelectOptions =
              Boolean(attribute.options?.length) || attribute.type === "boolean";
            const initialSpecValue = value
              ? `${attribute.key}:${value}`
              : ALL_SENTINEL;
            const specOptions = hasSelectOptions
              ? [
                  { value: ALL_SENTINEL, label: en.catalog.allOptions },
                  ...(attribute.options?.length
                    ? attribute.options.map((option) => ({
                        value: `${attribute.key}:${option}`,
                        label: option,
                      }))
                    : [
                        {
                          value: `${attribute.key}:true`,
                          label: en.catalog.yes,
                        },
                        {
                          value: `${attribute.key}:false`,
                          label: en.catalog.no,
                        },
                      ]),
                ]
              : [];

            return (
              <div key={attribute.id} className="space-y-1.5">
                <Label
                  htmlFor={`spec-${attribute.id}`}
                  className="text-sm font-medium"
                >
                  {attribute.label}
                </Label>
                {hasSelectOptions ? (
                  <FilterSelect
                    key={initialSpecValue}
                    id={`spec-${attribute.id}`}
                    name="spec"
                    initialValue={initialSpecValue}
                    options={specOptions}
                    omitValue={ALL_SENTINEL}
                  />
                ) : (
                  <SpecFilterInput
                    id={`spec-${attribute.id}`}
                    attributeKey={attribute.key}
                    type={attribute.type === "number" ? "number" : "text"}
                    value={value}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
                  />
                )}
              </div>
            );
          })}
        </fieldset>
      ) : params.category_id ? (
        <p className="text-sm text-muted-foreground">{en.catalog.chooseCategoryForSpecs}</p>
      ) : null}

      <label className="flex min-h-11 items-center gap-3 text-sm">
        <input
          type="checkbox"
          name="in_stock"
          value="true"
          defaultChecked={params.in_stock === true}
          className="size-5 accent-primary"
        />
        {en.catalog.inStock}
      </label>

      {lockOffer ? (
        <input type="hidden" name="offer" value="true" />
      ) : (
        <label className="flex min-h-11 items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="offer"
            value="true"
            defaultChecked={params.offer === true}
            className="size-5 accent-primary"
          />
          {en.catalog.onOffer}
        </label>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="filter-sort" className="text-sm font-medium">
          {en.catalog.sortBy}
        </Label>
        <FilterSelect
          key={initialSortValue}
          id="filter-sort"
          name="sort"
          initialValue={initialSortValue}
          options={sortSelectOptions}
        />
      </div>

      <button
        type="submit"
        className="min-h-11 w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {en.catalog.applyFilters}
      </button>
    </form>
  );
}
