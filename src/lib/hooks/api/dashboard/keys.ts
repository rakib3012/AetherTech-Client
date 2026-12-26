import type { DashboardParams } from "@/lib/types/dashboardTypes";

export const dashboardKeys = {
  all: ["admin-dashboard"] as const,
  summaries: () => [...dashboardKeys.all, "summary"] as const,
  summary: (params: DashboardParams) =>
    [...dashboardKeys.summaries(), params] as const,
};
