export const orderKeys = {
  all: ["orders"] as const,
  create: () => [...orderKeys.all, "create"] as const,
};
