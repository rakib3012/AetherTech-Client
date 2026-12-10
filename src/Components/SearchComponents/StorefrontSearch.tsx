"use client";

import { Search01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { useGetProductAutocomplete } from "@/lib/hooks/api/product/getProductAutocomplete";
import { en } from "@/lib/i18n/en";

function useDebouncedValue(value: string, delay: number): string {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function StorefrontSearch({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const debouncedQuery = useDebouncedValue(query.trim(), 250);
  const autocomplete = useGetProductAutocomplete(
    { q: debouncedQuery, limit: 8 },
    { enabled: debouncedQuery.length > 0 },
  );
  const showSuggestions = isFocused && debouncedQuery.length > 0;
  const suggestions = autocomplete.data?.items ?? [];

  return (
    <div className="relative w-full">
      <form
        action="/search"
        method="get"
        role="search"
        className="flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-3 focus-within:ring-2 focus-within:ring-ring"
      >
        <label className="sr-only" htmlFor={compact ? "mobile-product-search" : "product-search"}>
          {en.catalog.searchInputLabel}
        </label>
        <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden="true" />
        <input
          id={compact ? "mobile-product-search" : "product-search"}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => window.setTimeout(() => setIsFocused(false), 150)}
          placeholder={en.nav.searchPlaceholder}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? "product-search-suggestions" : undefined}
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="min-h-9 rounded-md px-2 text-sm font-medium text-primary hover:bg-muted"
        >
          {en.nav.searchSubmit}
        </button>
      </form>

      {showSuggestions ? (
        <div
          id="product-search-suggestions"
          role="listbox"
          aria-label={en.catalog.searchSuggestions}
          className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-lg"
        >
          {autocomplete.isFetching ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">{en.catalog.searchLoading}</p>
          ) : suggestions.length > 0 ? (
            <ul>
              {suggestions.map((product) => (
                <li key={product.id}>
                  <Link
                    href={`/search?q=${encodeURIComponent(product.name)}`}
                    role="option"
                    aria-selected="false"
                    onClick={() => setIsFocused(false)}
                    className="flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted focus-visible:bg-muted"
                  >
                    <span className="min-w-0 truncate">{product.name}</span>
                    <span className="shrink-0 font-medium">
                      {formatMoney(product.offer_price ?? product.price)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {autocomplete.isError ? en.catalog.searchUnavailable : en.catalog.noSuggestions}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
