import type { BrandListParams } from "@/lib/types/catalogAdminTypes";

export const brandKeys = {
  all: ["adminBrands"] as const,
  lists: () => [...brandKeys.all, "list"] as const,
  list: (params: BrandListParams) => [...brandKeys.lists(), params] as const,
  create: () => [...brandKeys.all, "create"] as const,
  update: () => [...brandKeys.all, "update"] as const,
  remove: () => [...brandKeys.all, "remove"] as const,
};
