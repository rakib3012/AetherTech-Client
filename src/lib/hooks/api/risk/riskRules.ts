"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { riskKeys } from "@/lib/hooks/api/risk/keys";
import type { RiskRules, RiskRulesUpdatePayload } from "@/lib/types/riskTypes";

async function fetchRiskRules(): Promise<RiskRules> {
  return apiFetch<RiskRules>("/api/v1/admin/risk/rules", {
    method: "GET",
    scope: "admin",
  });
}

async function updateRiskRules(
  payload: RiskRulesUpdatePayload,
): Promise<RiskRules> {
  return apiFetch<RiskRules>("/api/v1/admin/risk/rules", {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useRiskRules(
  options?: Omit<UseQueryOptions<RiskRules, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<RiskRules, ApiError>({
    ...options,
    queryKey: riskKeys.rules(),
    queryFn: fetchRiskRules,
  });
}

export function useUpdateRiskRules(
  options?: Omit<
    UseMutationOptions<RiskRules, ApiError, RiskRulesUpdatePayload>,
    "mutationFn"
  >,
) {
  const queryClient = useQueryClient();

  return useMutation<RiskRules, ApiError, RiskRulesUpdatePayload>({
    ...options,
    mutationFn: updateRiskRules,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: riskKeys.rules() }),
        queryClient.invalidateQueries({
          queryKey: riskKeys.blacklistSuggestions(),
        }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
