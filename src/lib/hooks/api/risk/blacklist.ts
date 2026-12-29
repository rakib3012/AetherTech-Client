"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { riskKeys } from "@/lib/hooks/api/risk/keys";
import type {
  BlacklistEntry,
  BlacklistEntryCreatePayload,
  BlacklistListParams,
  BlacklistListResponse,
  BlacklistSuggestionListResponse,
} from "@/lib/types/riskTypes";

async function fetchBlacklist(
  params: BlacklistListParams,
): Promise<BlacklistListResponse> {
  return apiFetch<BlacklistListResponse>("/api/v1/admin/risk/blacklist", {
    method: "GET",
    scope: "admin",
    query: {
      page: params.page,
      page_size: params.page_size,
      search: params.search,
    },
  });
}

async function addBlacklist(
  payload: BlacklistEntryCreatePayload,
): Promise<BlacklistEntry> {
  return apiFetch<BlacklistEntry>("/api/v1/admin/risk/blacklist", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

async function deleteBlacklist(entryId: number): Promise<void> {
  await apiFetch<void>(`/api/v1/admin/risk/blacklist/${entryId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

async function fetchBlacklistSuggestions(): Promise<BlacklistSuggestionListResponse> {
  return apiFetch<BlacklistSuggestionListResponse>(
    "/api/v1/admin/risk/blacklist-suggestions",
    {
      method: "GET",
      scope: "admin",
    },
  );
}

export function useBlacklist(
  params: BlacklistListParams = {},
  options?: Omit<
    UseQueryOptions<BlacklistListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BlacklistListResponse, ApiError>({
    placeholderData: keepPreviousData,
    ...options,
    queryKey: riskKeys.blacklistList(params),
    queryFn: () => fetchBlacklist(params),
  });
}

export function useAddBlacklist(
  options?: Omit<
    UseMutationOptions<BlacklistEntry, ApiError, BlacklistEntryCreatePayload>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<BlacklistEntry, ApiError, BlacklistEntryCreatePayload>({
    ...options,
    mutationFn: addBlacklist,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riskKeys.blacklist() }),
        queryClient.invalidateQueries({ queryKey: riskKeys.whitelist() }),
        queryClient.invalidateQueries({
          queryKey: riskKeys.blacklistSuggestions(),
        }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useDeleteBlacklist(
  options?: Omit<UseMutationOptions<void, ApiError, number>, "mutationFn">,
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    ...options,
    mutationFn: deleteBlacklist,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riskKeys.blacklist() }),
        queryClient.invalidateQueries({
          queryKey: riskKeys.blacklistSuggestions(),
        }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useBlacklistSuggestions(
  options?: Omit<
    UseQueryOptions<BlacklistSuggestionListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BlacklistSuggestionListResponse, ApiError>({
    ...options,
    queryKey: riskKeys.blacklistSuggestions(),
    queryFn: fetchBlacklistSuggestions,
  });
}
