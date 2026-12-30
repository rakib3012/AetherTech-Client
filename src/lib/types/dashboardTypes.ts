import type { components } from "@/lib/api/schema";

export type DashboardResponse = components["schemas"]["DashboardResponse"];
export type DashboardCashSummary = components["schemas"]["DashboardCashSummary"];
export type DashboardActionOrderItem =
  components["schemas"]["DashboardActionOrderItem"];
export type DashboardActionQueue = components["schemas"]["DashboardActionQueue"];
export type DashboardRiskAlerts = components["schemas"]["DashboardRiskAlerts"];
export type DashboardRange = DashboardResponse["range"];

export interface DashboardParams {
  range?: DashboardRange;
  start_date?: string;
  end_date?: string;
}
