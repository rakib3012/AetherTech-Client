export const cartKeys = {
  all: ["cart"] as const,
  validate: () => [...cartKeys.all, "validate"] as const,
};
