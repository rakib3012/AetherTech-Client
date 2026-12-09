"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";

import { apiFetch, type ApiError, type QueryParamValue } from "@/lib/api/client";
import type {
  InventoryAdjustPayload,
  InventoryAlertList,
  InventoryAlertParams,
  InventoryBulkStockInPayload,
  InventoryBulkStockInResult,
  InventoryExportParams,
  InventoryLedger,
  InventoryLedgerParams,
  InventoryOverview,
  InventoryOverviewParams,
  InventorySettings,
  InventorySettingsPayload,
  InventoryStockInPayload,
  InventorySyncReport,
  InventoryVariant,
  InventoryVariantConfigPayload,
  InventoryVariantCostPayload,
  InventoryVariantSkuPayload,
} from "@/lib/types/inventoryTypes";

const inventoryKey = ["inventory"] as const;
const overviewKey = (params: InventoryOverviewParams) =>
  [...inventoryKey, "overview", params] as const;
const alertsKey = (params: InventoryAlertParams) => [...inventoryKey, "alerts", params] as const;
const ledgerKey = (params: InventoryLedgerParams) => [...inventoryKey, "ledger", params] as const;
const settingsKey = [...inventoryKey, "settings"] as const;

async function fetchInventoryOverview(params: InventoryOverviewParams): Promise<InventoryOverview> {
  return apiFetch<InventoryOverview>("/api/v1/admin/inventory", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useInventoryOverview(
  params: InventoryOverviewParams,
  options?: Omit<UseQueryOptions<InventoryOverview, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<InventoryOverview, ApiError>({
    ...options,
    queryKey: overviewKey(params),
    queryFn: () => fetchInventoryOverview(params),
  });
}

async function fetchInventoryAlerts(params: InventoryAlertParams): Promise<InventoryAlertList> {
  return apiFetch<InventoryAlertList>("/api/v1/admin/inventory/alerts", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useInventoryAlerts(
  params: InventoryAlertParams,
  options?: Omit<UseQueryOptions<InventoryAlertList, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<InventoryAlertList, ApiError>({
    ...options,
    queryKey: alertsKey(params),
    queryFn: () => fetchInventoryAlerts(params),
  });
}

async function fetchInventoryLedger(params: InventoryLedgerParams): Promise<InventoryLedger> {
  return apiFetch<InventoryLedger>("/api/v1/admin/inventory/ledger", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
  });
}

export function useInventoryLedger(
  params: InventoryLedgerParams,
  options?: Omit<UseQueryOptions<InventoryLedger, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<InventoryLedger, ApiError>({
    ...options,
    queryKey: ledgerKey(params),
    queryFn: () => fetchInventoryLedger(params),
  });
}

async function fetchInventorySettings(): Promise<InventorySettings> {
  return apiFetch<InventorySettings>("/api/v1/admin/inventory/settings", {
    method: "GET",
    scope: "admin",
  });
}

export function useInventorySettings(
  options?: Omit<UseQueryOptions<InventorySettings, ApiError>, "queryKey" | "queryFn">,
) {
  return useQuery<InventorySettings, ApiError>({
    ...options,
    queryKey: settingsKey,
    queryFn: fetchInventorySettings,
  });
}

async function submitStockIn(payload: InventoryStockInPayload): Promise<InventoryVariant> {
  return apiFetch<InventoryVariant>("/api/v1/admin/inventory/stock-in", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useInventoryStockIn(
  options?: Omit<
    UseMutationOptions<InventoryVariant, ApiError, InventoryStockInPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<InventoryVariant, ApiError, InventoryStockInPayload>({
    ...options,
    mutationKey: [...inventoryKey, "stock-in"],
    mutationFn: submitStockIn,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function submitBulkStockIn(
  payload: InventoryBulkStockInPayload,
): Promise<InventoryBulkStockInResult> {
  return apiFetch<InventoryBulkStockInResult>("/api/v1/admin/inventory/stock-in/bulk", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useInventoryBulkStockIn(
  options?: Omit<
    UseMutationOptions<InventoryBulkStockInResult, ApiError, InventoryBulkStockInPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<InventoryBulkStockInResult, ApiError, InventoryBulkStockInPayload>({
    ...options,
    mutationKey: [...inventoryKey, "bulk-stock-in"],
    mutationFn: submitBulkStockIn,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function submitStockAdjustment(payload: InventoryAdjustPayload): Promise<InventoryVariant> {
  return apiFetch<InventoryVariant>("/api/v1/admin/inventory/adjust", {
    method: "POST",
    scope: "admin",
    body: payload,
  });
}

export function useInventoryAdjustment(
  options?: Omit<
    UseMutationOptions<InventoryVariant, ApiError, InventoryAdjustPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<InventoryVariant, ApiError, InventoryAdjustPayload>({
    ...options,
    mutationKey: [...inventoryKey, "adjust"],
    mutationFn: submitStockAdjustment,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function updateVariantConfig({
  variantId,
  payload,
}: {
  variantId: number;
  payload: InventoryVariantConfigPayload;
}): Promise<InventoryVariant> {
  return apiFetch<InventoryVariant>(`/api/v1/admin/inventory/variants/${variantId}/config`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateInventoryVariantConfig(
  options?: Omit<
    UseMutationOptions<
      InventoryVariant,
      ApiError,
      { variantId: number; payload: InventoryVariantConfigPayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    InventoryVariant,
    ApiError,
    { variantId: number; payload: InventoryVariantConfigPayload }
  >({
    ...options,
    mutationKey: [...inventoryKey, "config"],
    mutationFn: updateVariantConfig,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function updateVariantSku({
  variantId,
  payload,
}: {
  variantId: number;
  payload: InventoryVariantSkuPayload;
}): Promise<InventoryVariant> {
  return apiFetch<InventoryVariant>(`/api/v1/admin/inventory/variants/${variantId}/sku`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateInventoryVariantSku(
  options?: Omit<
    UseMutationOptions<
      InventoryVariant,
      ApiError,
      { variantId: number; payload: InventoryVariantSkuPayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    InventoryVariant,
    ApiError,
    { variantId: number; payload: InventoryVariantSkuPayload }
  >({
    ...options,
    mutationKey: [...inventoryKey, "sku"],
    mutationFn: updateVariantSku,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function updateVariantCost({
  variantId,
  payload,
}: {
  variantId: number;
  payload: InventoryVariantCostPayload;
}): Promise<InventoryVariant> {
  return apiFetch<InventoryVariant>(`/api/v1/admin/inventory/variants/${variantId}/cost`, {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateInventoryVariantCost(
  options?: Omit<
    UseMutationOptions<
      InventoryVariant,
      ApiError,
      { variantId: number; payload: InventoryVariantCostPayload }
    >,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<
    InventoryVariant,
    ApiError,
    { variantId: number; payload: InventoryVariantCostPayload }
  >({
    ...options,
    mutationKey: [...inventoryKey, "cost"],
    mutationFn: updateVariantCost,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function updateInventorySettings(payload: InventorySettingsPayload): Promise<InventorySettings> {
  return apiFetch<InventorySettings>("/api/v1/admin/inventory/settings", {
    method: "PATCH",
    scope: "admin",
    body: payload,
  });
}

export function useUpdateInventorySettings(
  options?: Omit<
    UseMutationOptions<InventorySettings, ApiError, InventorySettingsPayload>,
    "mutationKey" | "mutationFn"
  >,
) {
  const queryClient = useQueryClient();
  return useMutation<InventorySettings, ApiError, InventorySettingsPayload>({
    ...options,
    mutationKey: [...inventoryKey, "settings-update"],
    mutationFn: updateInventorySettings,
    onSuccess: async (data, variables, onMutateResult, context) => {
      await queryClient.invalidateQueries({ queryKey: inventoryKey });
      await options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
}

async function runSkuSync(): Promise<InventorySyncReport> {
  return apiFetch<InventorySyncReport>("/api/v1/admin/inventory/sync-skus", {
    method: "POST",
    scope: "admin",
  });
}

export function useInventorySkuSync(
  options?: Omit<
    UseMutationOptions<InventorySyncReport, ApiError, void>,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation<InventorySyncReport, ApiError, void>({
    ...options,
    mutationKey: [...inventoryKey, "sync-skus"],
    mutationFn: runSkuSync,
  });
}

async function exportInventory(params: InventoryExportParams): Promise<string> {
  return apiFetch<string>("/api/v1/admin/inventory/export", {
    method: "GET",
    scope: "admin",
    query: params as Record<string, QueryParamValue>,
    headers: { Accept: "text/csv" },
    responseType: "text",
  });
}

export function useInventoryCsvExport(
  options?: Omit<
    UseMutationOptions<string, ApiError, InventoryExportParams>,
    "mutationKey" | "mutationFn"
  >,
) {
  return useMutation<string, ApiError, InventoryExportParams>({
    ...options,
    mutationKey: [...inventoryKey, "export"],
    mutationFn: exportInventory,
  });
}
