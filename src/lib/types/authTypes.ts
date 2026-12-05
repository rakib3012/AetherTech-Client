import type { components } from "@/lib/api/schema";

export type CustomerRegisterPayload = components["schemas"]["CustomerRegisterRequest"];
export type CustomerLoginPayload = components["schemas"]["CustomerLoginRequest"];
export type CustomerUser = components["schemas"]["CustomerResponse"];
export type CustomerAuthResponse = components["schemas"]["CustomerAuthResponse"];
export type AuthMessageResponse = components["schemas"]["MessageResponse"];
