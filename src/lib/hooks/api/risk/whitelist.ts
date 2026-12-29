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
  BlacklistListResponse,
  WhitelistListParams,
} from "@/lib/types/riskTypes";

async function fetchWhitelist(
  params: WhitelistListParams,
): Promise<BlacklistListResponse> {
  return apiFetch<BlacklistListResponse>("/api/v1/admin/risk/whitelist", {
    method: "GET",
    scope: "admin",
    query: {
      page: params.page,
      page_size: params.page_size,
      search: params.search,
    },
  });
}

async function addWhitelist(
  payload: BlacklistEntryCreatePayload,
): Promise<BlacklistEntry> {
  return apiFetch<BlacklistEntry>("/api/v1/admin/risk/whitelist", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

async function deleteWhitelist(entryId: number): Promise<void> {
  await apiFetch<void>(`/api/v1/admin/risk/whitelist/${entryId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useWhitelist(
  params: WhitelistListParams = {},
  options?: Omit<
    UseQueryOptions<BlacklistListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<BlacklistListResponse, ApiError>({
    placeholderData: keepPreviousData,
    ...options,
    queryKey: riskKeys.whitelistList(params),
    queryFn: () => fetchWhitelist(params),
  });
}

export function useAddWhitelist(
  options?: Omit<
    UseMutationOptions<BlacklistEntry, ApiError, BlacklistEntryCreatePayload>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<BlacklistEntry, ApiError, BlacklistEntryCreatePayload>({
    ...options,
    mutationFn: addWhitelist,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riskKeys.whitelist() }),
        queryClient.invalidateQueries({ queryKey: riskKeys.blacklist() }),
        queryClient.invalidateQueries({
          queryKey: riskKeys.blacklistSuggestions(),
        }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

export function useDeleteWhitelist(
  options?: Omit<UseMutationOptions<void, ApiError, number>, "mutationFn">,
) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    ...options,
    mutationFn: deleteWhitelist,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: riskKeys.whitelist() });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
