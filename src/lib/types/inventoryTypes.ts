import type { components, paths } from "@/lib/api/schema";

export type InventoryVariant = components["schemas"]["InventoryVariantItemResponse"];
export type InventoryOverview = components["schemas"]["InventoryOverviewResponse"];
export type InventoryAlertList = components["schemas"]["InventoryAlertListResponse"];
export type InventorySettings = components["schemas"]["InventorySettingsResponse"];
export type InventoryLedger = components["schemas"]["StockLedgerListResponse"];
export type InventoryLedgerItem = components["schemas"]["StockLedgerItemResponse"];
export type InventoryBulkStockInResult = components["schemas"]["BulkStockInResponse"];
export type InventorySyncReport = components["schemas"]["SyncSkusReportResponse"];

export type InventoryStockInPayload = components["schemas"]["StockInRequest"];
export type InventoryBulkStockInPayload = components["schemas"]["BulkStockInRequest"];
export type InventoryAdjustPayload = components["schemas"]["StockAdjustRequest"];
export type InventoryVariantConfigPayload =
  components["schemas"]["VariantInventoryConfigUpdateRequest"];
export type InventoryVariantSkuPayload = components["schemas"]["VariantSkuUpdateRequest"];
export type InventoryVariantCostPayload = components["schemas"]["VariantUnitCostUpdateRequest"];
export type InventorySettingsPayload = components["schemas"]["InventorySettingsUpdateRequest"];

export type InventoryOverviewParams = NonNullable<
  paths["/api/v1/admin/inventory"]["get"]["parameters"]["query"]
>;
export type InventoryAlertParams = NonNullable<
  paths["/api/v1/admin/inventory/alerts"]["get"]["parameters"]["query"]
>;
export type InventoryLedgerParams = NonNullable<
  paths["/api/v1/admin/inventory/ledger"]["get"]["parameters"]["query"]
>;
export type InventoryExportParams = NonNullable<
  paths["/api/v1/admin/inventory/export"]["get"]["parameters"]["query"]
>;