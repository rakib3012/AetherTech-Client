"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { courierKeys } from "@/lib/hooks/api/courier/keys";
import type {
  ConsignmentListParams,
  ConsignmentListResponse,
} from "@/lib/types/courierTypes";

async function fetchAdminConsignments(
  params: ConsignmentListParams,
): Promise<ConsignmentListResponse> {
  return apiFetch<ConsignmentListResponse>(
    "/api/v1/admin/courier/consignments",
    {
      method: "GET",
      scope: "admin",
      query: {
        status: params.status,
        reconciled: params.reconciled,
        search: params.search,
        page: params.page,
        page_size: params.page_size,
      },
    },
  );
}

export function useAdminConsignments(
  params: ConsignmentListParams = {},
  options?: Omit<
    UseQueryOptions<ConsignmentListResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<ConsignmentListResponse, ApiError>({
    placeholderData: keepPreviousData,
    ...options,
    queryKey: courierKeys.consignmentList(params),
    queryFn: () => fetchAdminConsignments(params),
  });
}
