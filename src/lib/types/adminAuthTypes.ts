import type { components } from "@/lib/api/schema";

export type AdminLoginPayload = components["schemas"]["AdminLoginRequest"];
export type AdminUser = components["schemas"]["AdminUserResponse"];
export type AdminAuthResponse = components["schemas"]["AdminAuthResponse"];
export type AdminChangePasswordPayload = components["schemas"]["AdminChangePasswordRequest"];
export type AdminMessageResponse = components["schemas"]["MessageResponse"];
