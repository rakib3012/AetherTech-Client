"use client";

import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

import { apiFetch, type ApiError } from "@/lib/api/client";
import { collectionKeys } from "@/lib/hooks/api/collections/keys";
import type { AdminCollectionDetail } from "@/lib/types/collectionTypes";

async function fetchCollection(
  collectionId: number,
): Promise<AdminCollectionDetail> {
  return apiFetch<AdminCollectionDetail>(
    `/api/v1/admin/collections/${collectionId}`,
    {
      method: "GET",
      scope: "admin",
    },
  );
}

export function useGetCollection(
  collectionId: number,
  options?: Omit<
    UseQueryOptions<AdminCollectionDetail, ApiError>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery<AdminCollectionDetail, ApiError>({
    ...options,
    queryKey: collectionKeys.detail(collectionId),
    queryFn: () => fetchCollection(collectionId),
    enabled: collectionId > 0 && (options?.enabled ?? true),
  });
}
