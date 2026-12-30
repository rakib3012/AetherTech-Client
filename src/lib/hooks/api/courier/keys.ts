import type { ConsignmentListParams } from "@/lib/types/courierTypes";

export const courierKeys = {
  all: ["admin", "courier"] as const,
  consignments: () => [...courierKeys.all, "consignments"] as const,
  consignmentList: (params: ConsignmentListParams) =>
    [...courierKeys.consignments(), "list", params] as const,
};
