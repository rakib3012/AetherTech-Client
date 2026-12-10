import { en } from "@/lib/i18n/en";
import type {
  ProductListParams,
  PublicAttribute,
  PublicBrand,
  PublicCategoryNode,
} from "@/lib/types/storefrontTypes";
import { SpecFilterInput } from "@/Components/StorefrontComponents/SpecFilterInput";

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
        <label className="block space-y-1.5 text-sm font-medium">
          {en.catalog.category}
          <select
            name="category_id"
            defaultValue={params.category_id ? String(params.category_id) : ""}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
          >
            <option value="">{en.catalog.allCategories}</option>
            {categoryOptions.map(({ category, depth }) => (
              <option key={category.id} value={category.id}>
                {`${"— ".repeat(depth)}${category.name}`}
              </option>
            ))}
          </select>
        </label>
      )}

      {lockedBrandId ? (
        <input type="hidden" name="brand_id" value={lockedBrandId} />
      ) : (
        <label className="block space-y-1.5 text-sm font-medium">
          {en.catalog.brand}
          <select
            name="brand_id"
            defaultValue={params.brand_id ? String(params.brand_id) : ""}
            className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
          >
            <option value="">{en.catalog.allBrands}</option>
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </label>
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
            return (
              <label
                key={attribute.id}
                className="block space-y-1.5 text-sm font-medium"
                htmlFor={`spec-${attribute.id}`}
              >
                {attribute.label}
                {attribute.options?.length || attribute.type === "boolean" ? (
                  <select
                    id={`spec-${attribute.id}`}
                    name="spec"
                    defaultValue={value ? `${attribute.key}:${value}` : ""}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
                  >
                    <option value="">{en.catalog.allOptions}</option>
                    {(attribute.options?.length
                      ? attribute.options.map((option) => [option, option] as const)
                      : [
                          [en.catalog.yes, "true"],
                          [en.catalog.no, "false"],
                        ] as const
                    ).map(([label, optionValue]) => (
                      <option key={optionValue} value={`${attribute.key}:${optionValue}`}>
                        {label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <SpecFilterInput
                    id={`spec-${attribute.id}`}
                    attributeKey={attribute.key}
                    type={attribute.type === "number" ? "number" : "text"}
                    value={value}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
                  />
                )}
              </label>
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

      <label className="block space-y-1.5 text-sm font-medium">
        {en.catalog.sortBy}
        <select
          name="sort"
          defaultValue={params.sort ?? "newest"}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-base"
        >
          <option value="newest">{en.catalog.newest}</option>
          <option value="price_asc">{en.catalog.priceLowHigh}</option>
          <option value="price_desc">{en.catalog.priceHighLow}</option>
          <option value="popular">{en.catalog.popular}</option>
        </select>
      </label>

      <button
        type="submit"
        className="min-h-11 w-full rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {en.catalog.applyFilters}
      </button>
    </form>
  );
}
