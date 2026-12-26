import type { components } from "@/lib/api/schema";

export type DashboardResponse = components["schemas"]["DashboardResponse"];
export type DashboardCashSummary = components["schemas"]["DashboardCashSummary"];
export type DashboardRange = DashboardResponse["range"];

export interface DashboardParams {
  range?: DashboardRange;
  start_date?: string;
  end_date?: string;
}
