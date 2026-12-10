import type {
  ProductAutocompleteParams,
  ProductListParams,
} from "@/lib/types/storefrontTypes";

export const productKeys = {
  all: ["product"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params: ProductListParams) => [...productKeys.lists(), params] as const,
  details: () => [...productKeys.all, "detail"] as const,
  detail: (slug: string) => [...productKeys.details(), slug] as const,
  autocomplete: (params: ProductAutocompleteParams) =>
    [...productKeys.all, "autocomplete", params] as const,
};
