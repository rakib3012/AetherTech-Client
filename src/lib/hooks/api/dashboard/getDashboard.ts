"use client";

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { dashboardKeys } from "@/lib/hooks/api/dashboard/keys";
import type {
  DashboardParams,
  DashboardResponse,
} from "@/lib/types/dashboardTypes";

async function fetchAdminDashboard(
  params: DashboardParams,
): Promise<DashboardResponse> {
  // apiFetch omits query params with value "all"; pass range=all on the path so
  // the backend does not fall back to its default "today" window.
  const path =
    params.range === "all"
      ? "/api/v1/admin/dashboard?range=all"
      : "/api/v1/admin/dashboard";

  const query: Record<string, QueryParamValue> = {
    range: params.range === "all" ? undefined : params.range,
    start_date: params.start_date,
    end_date: params.end_date,
  };

  return apiFetch<DashboardResponse>(path, {
    method: "GET",
    scope: "admin",
    query,
  });
}

export function useGetAdminDashboard(
  params: DashboardParams = {},
  options?: Omit<
    UseQueryOptions<DashboardResponse, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<DashboardResponse, ApiError>({
    ...options,
    queryKey: dashboardKeys.summary(params),
    queryFn: () => fetchAdminDashboard(params),
    placeholderData: keepPreviousData,
  });
}
