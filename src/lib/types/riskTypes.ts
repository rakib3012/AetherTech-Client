import type { components, paths } from "@/lib/api/schema";

export type BlacklistEntry = components["schemas"]["BlacklistEntryResponse"];
export type BlacklistEntryCreatePayload =
  components["schemas"]["BlacklistEntryCreateRequest"];
export type BlacklistListResponse =
  components["schemas"]["BlacklistListResponse"];

export type BlacklistSuggestion =
  components["schemas"]["BlacklistSuggestionItem"];
export type BlacklistSuggestionListResponse =
  components["schemas"]["BlacklistSuggestionListResponse"];

export type FlaggedOrder = components["schemas"]["FlaggedOrderItem"];
export type FlaggedOrderReason = components["schemas"]["FlaggedOrderReasonItem"];
export type FlaggedOrderListResponse =
  components["schemas"]["FlaggedOrderListResponse"];
export type RiskBand = FlaggedOrder["band"];

export type RiskRules = components["schemas"]["RiskRulesResponse"];
export type RiskRulesUpdatePayload =
  components["schemas"]["RiskRulesUpdateRequest"];

export type BlacklistListParams = NonNullable<
  paths["/api/v1/admin/risk/blacklist"]["get"]["parameters"]["query"]
>;
export type WhitelistListParams = NonNullable<
  paths["/api/v1/admin/risk/whitelist"]["get"]["parameters"]["query"]
>;
export type FlaggedOrderListParams = NonNullable<
  paths["/api/v1/admin/risk/flagged-orders"]["get"]["parameters"]["query"]
>;
