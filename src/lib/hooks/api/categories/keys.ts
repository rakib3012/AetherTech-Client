import type { CategoryListParams } from "@/lib/types/catalogAdminTypes";

export const categoryKeys = {
  all: ["adminCategories"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (params: CategoryListParams) => [...categoryKeys.lists(), params] as const,
  create: () => [...categoryKeys.all, "create"] as const,
  update: () => [...categoryKeys.all, "update"] as const,
  remove: () => [...categoryKeys.all, "remove"] as const,
};
