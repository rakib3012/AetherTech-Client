export const adminAuthKeys = {
  all: ["adminAuth"] as const,
  me: () => [...adminAuthKeys.all, "me"] as const,
  login: () => [...adminAuthKeys.all, "login"] as const,
  logout: () => [...adminAuthKeys.all, "logout"] as const,
  changePassword: () => [...adminAuthKeys.all, "changePassword"] as const,
};
