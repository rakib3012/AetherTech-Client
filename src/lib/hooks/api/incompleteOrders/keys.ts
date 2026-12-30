import type { AdminIncompleteOrderListParams } from "@/lib/types/incompleteOrderTypes";

export const incompleteOrderKeys = {
  all: ["admin-incomplete-orders"] as const,
  lists: () => [...incompleteOrderKeys.all, "list"] as const,
  list: (params: AdminIncompleteOrderListParams) =>
    [...incompleteOrderKeys.lists(), params] as const,
};
