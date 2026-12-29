import type {
  BlacklistListParams,
  FlaggedOrderListParams,
  WhitelistListParams,
} from "@/lib/types/riskTypes";

export const riskKeys = {
  all: ["admin", "risk"] as const,
  blacklist: () => [...riskKeys.all, "blacklist"] as const,
  blacklistList: (params: BlacklistListParams) =>
    [...riskKeys.blacklist(), "list", params] as const,
  blacklistSuggestions: () =>
    [...riskKeys.all, "blacklist-suggestions"] as const,
  whitelist: () => [...riskKeys.all, "whitelist"] as const,
  whitelistList: (params: WhitelistListParams) =>
    [...riskKeys.whitelist(), "list", params] as const,
  flaggedOrders: () => [...riskKeys.all, "flagged-orders"] as const,
  flaggedOrdersList: (params: FlaggedOrderListParams) =>
    [...riskKeys.flaggedOrders(), "list", params] as const,
  rules: () => [...riskKeys.all, "rules"] as const,
};
