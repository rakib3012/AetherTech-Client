"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import { dashboardKeys } from "@/lib/hooks/api/dashboard/keys";
import type {
  AdminOrderCallLog,
  AdminOrderCallLogCreatePayload,
  AdminOrderCustomCreatePayload,
  AdminOrderDetail,
  AdminOrderDuplicateCancelRequest,
  AdminOrderDuplicateMergeRequest,
  AdminOrderEditPayload,
  AdminOrderExportParams,
  AdminOrderListParams,
  AdminOrderListResponse,
  AdminOrderMessageResponse,
  AdminOrderNotePayload,
  AdminOrderReturnCreatePayload,
  AdminOrderReturnUpdatePayload,
  AdminOrderStatusPayload,
} from "@/lib/types/adminOrderTypes";
import type { PublicProductDetail } from "@/lib/types/storefrontTypes";

const adminOrdersKey = ["admin-orders"] as const;
const listKey = (params: AdminOrderListParams) => [...adminOrdersKey, "list", params] as const;
const detailKey = (orderId: number) => [...adminOrdersKey, "detail", orderId] as const;
const pickerProductKey = (slug: string) => [...adminOrdersKey, "picker-product", slug] as const;

export const adminOrderKeys = {
  all: adminOrdersKey,
  lists: () => [...adminOrdersKey, "list"] as const,
  list: listKey,
  detail: detailKey,
};

async function fetchAdminOrders(params: AdminOrderListParams): Promise<AdminOrderListResponse> {
  return apiFetch<AdminOrderListResponse>("/api/v1/admin/orders", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useAdminOrders(
  params: AdminOrderListParams,
  options?: Omit<UseQueryOptions<AdminOrderListResponse, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<AdminOrderListResponse, ApiError>({
    ...options,
    queryKey: listKey(params),
    queryFn: () => fetchAdminOrders(params),
  });
}

async function fetchAdminOrderDetail(orderId: number): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}`, {
    method: "GET",
    scope: "admin",
  });
}

export function useAdminOrderDetail(
  orderId: number,
  options?: Omit<UseQueryOptions<AdminOrderDetail, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<AdminOrderDetail, ApiError>({
    ...options,
    queryKey: detailKey(orderId),
    queryFn: () => fetchAdminOrderDetail(orderId),
  });
}

async function fetchPickerProduct(slug: string): Promise<PublicProductDetail> {
  return apiFetch<PublicProductDetail>(`/api/v1/products/${encodeURIComponent(slug)}`, {
    method: "GET",
  });
}

export function useAdminOrderPickerProduct(
  slug: string | null,
  options?: Omit<UseQueryOptions<PublicProductDetail, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<PublicProductDetail, ApiError>({
    ...options,
    queryKey: pickerProductKey(slug ?? ""),
    queryFn: () => fetchPickerProduct(slug ?? ""),
    enabled: Boolean(slug) && (options?.enabled ?? true),
  });
}

async function updateStatus({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderStatusPayload;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/status`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAdminOrderStatus(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderStatusPayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; payload: AdminOrderStatusPayload }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "status"],
    mutationFn: updateStatus,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await queryClient.invalidateQueries({ queryKey: [...adminOrdersKey, "list"] });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function editOrder({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderEditPayload;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useEditAdminOrder(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderEditPayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<AdminOrderDetail, ApiError, { orderId: number; payload: AdminOrderEditPayload }>({
    ...options,
    mutationKey: [...adminOrdersKey, "edit"],
    mutationFn: editOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await queryClient.invalidateQueries({ queryKey: [...adminOrdersKey, "list"] });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function addNote({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderNotePayload;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/notes`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useAddAdminOrderNote(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderNotePayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; payload: AdminOrderNotePayload }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "note"],
    mutationFn: addNote,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function addCallLog(
  orderId: number,
  payload: AdminOrderCallLogCreatePayload,
): Promise<AdminOrderCallLog> {
  return apiFetch<AdminOrderCallLog>(`/api/v1/admin/orders/${orderId}/call-logs`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useAddAdminOrderCallLog(
  orderId: number,
  options?: Omit<
    UseMutationOptions<AdminOrderCallLog, ApiError, AdminOrderCallLogCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<AdminOrderCallLog, ApiError, AdminOrderCallLogCreatePayload>({
    ...options,
    mutationKey: [...adminOrdersKey, "call-log", orderId],
    mutationFn: (payload) => addCallLog(orderId, payload),
    onSuccess: async (data, variables, onMutateResult, context) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(orderId) }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() }),
      ]);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function createReturn({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderReturnCreatePayload;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/returns`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateAdminOrderReturn(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderReturnCreatePayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; payload: AdminOrderReturnCreatePayload }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "return-create"],
    mutationFn: createReturn,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function updateReturn({
  orderId,
  returnId,
  payload,
}: {
  orderId: number;
  returnId: number;
  payload: AdminOrderReturnUpdatePayload;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/returns/${returnId}`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateAdminOrderReturn(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; returnId: number; payload: AdminOrderReturnUpdatePayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; returnId: number; payload: AdminOrderReturnUpdatePayload }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "return-update"],
    mutationFn: updateReturn,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function approveReturnRestock({
  orderId,
  returnId,
}: {
  orderId: number;
  returnId: number;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(
    `/api/v1/admin/orders/${orderId}/returns/${returnId}/approve-restock`,
    {
      method: "POST",
      scope: "admin",
    },
  );
}

export function useApproveAdminOrderReturnRestock(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; returnId: number }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<AdminOrderDetail, ApiError, { orderId: number; returnId: number }>({
    ...options,
    mutationKey: [...adminOrdersKey, "return-restock"],
    mutationFn: approveReturnRestock,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(variables.orderId), data);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function createCustomOrder(
  payload: AdminOrderCustomCreatePayload,
): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>("/api/v1/admin/orders/custom", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCreateAdminOrderCustom(
  options?: Omit<
    UseMutationOptions<AdminOrderDetail, ApiError, AdminOrderCustomCreatePayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<AdminOrderDetail, ApiError, AdminOrderCustomCreatePayload>({
    ...options,
    mutationKey: [...adminOrdersKey, "custom-create"],
    mutationFn: createCustomOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(detailKey(data.id), data);
      await queryClient.invalidateQueries({ queryKey: [...adminOrdersKey, "list"] });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function deleteOrder(orderId: number): Promise<AdminOrderMessageResponse> {
  return apiFetch<AdminOrderMessageResponse>(`/api/v1/admin/orders/${orderId}`, {
    method: "DELETE",
    scope: "admin",
  });
}

export function useDeleteAdminOrder(
  options?: Omit<
    UseMutationOptions<AdminOrderMessageResponse, ApiError, number>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<AdminOrderMessageResponse, ApiError, number>({
    ...options,
    mutationKey: [...adminOrdersKey, "delete"],
    mutationFn: deleteOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: [...adminOrdersKey, "list"] });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function exportOrders(params: AdminOrderExportParams): Promise<string> {
  return apiFetch<string>("/api/v1/admin/orders/export", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
    headers: { Accept: "text/csv" },
    responseType: "text",
  });
}

export function useAdminOrdersCsvExport(
  options?: Omit<
    UseMutationOptions<string, ApiError, AdminOrderExportParams>,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation<string, ApiError, AdminOrderExportParams>({
    ...options,
    mutationKey: [...adminOrdersKey, "export"],
    mutationFn: exportOrders,
  });
}

async function mergeDuplicateOrder({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderDuplicateMergeRequest;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/duplicate/merge`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useMergeDuplicateOrder(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderDuplicateMergeRequest }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; payload: AdminOrderDuplicateMergeRequest }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "duplicate-merge"],
    mutationFn: mergeDuplicateOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(adminOrderKeys.detail(variables.orderId), data);
      const targetOrderId = variables.payload.target_order_id ?? data.duplicate_of_id;
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(variables.orderId) }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ];
      if (targetOrderId != null) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(targetOrderId) }),
        );
      }
      await Promise.all(invalidations);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function cancelDuplicateOrder({
  orderId,
  payload,
}: {
  orderId: number;
  payload: AdminOrderDuplicateCancelRequest;
}): Promise<AdminOrderDetail> {
  return apiFetch<AdminOrderDetail>(`/api/v1/admin/orders/${orderId}/duplicate/cancel`, {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useCancelDuplicateOrder(
  options?: Omit<
    UseMutationOptions<
      AdminOrderDetail,
      ApiError,
      { orderId: number; payload: AdminOrderDuplicateCancelRequest }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    AdminOrderDetail,
    ApiError,
    { orderId: number; payload: AdminOrderDuplicateCancelRequest }
  >({
    ...options,
    mutationKey: [...adminOrdersKey, "duplicate-cancel"],
    mutationFn: cancelDuplicateOrder,
    onSuccess: async (data, variables, onMutateResult, context) => {
      queryClient.setQueryData(adminOrderKeys.detail(variables.orderId), data);
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.lists() }),
        queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(variables.orderId) }),
        queryClient.invalidateQueries({ queryKey: dashboardKeys.all }),
      ];
      if (data.duplicate_of_id != null) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: adminOrderKeys.detail(data.duplicate_of_id) }),
        );
      }
      await Promise.all(invalidations);
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}
