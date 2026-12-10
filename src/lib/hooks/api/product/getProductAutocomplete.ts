"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { productKeys } from "@/lib/hooks/api/product/keys";
import type {
  ProductAutocompleteParams,
  ProductAutocompleteResponse,
} from "@/lib/types/storefrontTypes";

async function fetchProductAutocomplete(
  params: ProductAutocompleteParams,
): Promise<ProductAutocompleteResponse> {
  return apiFetch<ProductAutocompleteResponse>("/api/v1/products/search", {
    method: "GET",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useGetProductAutocomplete(
  params: ProductAutocompleteParams,
  options?: Omit<
    UseQueryOptions<ProductAutocompleteResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<ProductAutocompleteResponse, ApiError>({
    ...options,
    queryKey: productKeys.autocomplete(params),
    queryFn: () => fetchProductAutocomplete(params),
    enabled: Boolean(params.q.trim()) && (options?.enabled ?? true),
    staleTime: 30_000,
  });
}
