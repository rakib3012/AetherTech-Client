"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { resolveMediaUrl } from "@/lib/api/media";
import { useGetProductAutocomplete } from "@/lib/hooks/api/product/getProductAutocomplete";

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
        className="flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 focus-within:ring-2 focus-within:ring-ring"
      >
        <label className="sr-only" htmlFor={compact ? "mobile-product-search" : "product-search"}>
          Search products
        </label>
        <Search size={18} aria-hidden="true" />
        <input
          id={compact ? "mobile-product-search" : "product-search"}
          type="search"
          name="q"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => window.setTimeout(() => setIsFocused(false), 150)}
          placeholder="Search products..."
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
          aria-controls={showSuggestions ? "product-search-suggestions" : undefined}
          className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          className="sr-only"
        >
          Search
        </button>
      </form>

      {showSuggestions ? (
        <div
          id="product-search-suggestions"
          role="listbox"
          aria-label="Suggested products"
          className="absolute z-30 mt-2 max-h-96 w-full overflow-y-auto rounded-lg border border-border bg-card p-2 shadow-lg"
        >
          {autocomplete.isFetching ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">Searching...</p>
          ) : suggestions.length > 0 ? (
            <ul>
              {suggestions.map((product) => {
                const thumbnailUrl = resolveMediaUrl(product.primary_image_url);
                return (
                  <li key={product.id}>
                    <Link
                      href={`/products/${encodeURIComponent(product.slug)}`}
                      role="option"
                      aria-selected="false"
                      onClick={() => setIsFocused(false)}
                      className="flex min-h-12 items-center justify-between gap-3 rounded-md px-3 py-2 text-sm hover:bg-muted focus-visible:bg-muted"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        {thumbnailUrl ? (
                          <Image
                            src={thumbnailUrl}
                            alt=""
                            width={32}
                            height={32}
                            unoptimized={thumbnailUrl.startsWith("/media/")}
                            className="size-8 shrink-0 rounded-md border border-border/60 bg-muted object-cover"
                          />
                        ) : null}
                        <span className="min-w-0 truncate">{product.name}</span>
                      </span>
                      <span className="shrink-0 font-medium">
                        {formatMoney(product.offer_price ?? product.price)}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {autocomplete.isError
                ? "Search suggestions are temporarily unavailable."
                : "No matching products yet."}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}
