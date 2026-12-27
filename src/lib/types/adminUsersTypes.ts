import type { components, paths } from "@/lib/api/schema";

export type StaffUser = components["schemas"]["AdminUserResponse"];
export type StaffUserListResponse =
  components["schemas"]["AdminUserListResponse"];
export type StaffUserCreatePayload =
  components["schemas"]["AdminUserCreateRequest"];
export type StaffUserUpdatePayload =
  components["schemas"]["AdminUserUpdateRequest"];
export type ResetOperatorPasswordPayload =
  components["schemas"]["AdminResetPasswordRequest"];
export type ChangeOwnPasswordPayload =
  components["schemas"]["AdminChangePasswordRequest"];
export type StaffMessageResponse = components["schemas"]["MessageResponse"];

export type StaffUserListParams = NonNullable<
  paths["/api/v1/admin/users"]["get"]["parameters"]["query"]
>;

export interface UpdateStaffUserVariables {
  userId: number;
  payload: StaffUserUpdatePayload;
}

export interface ResetOperatorPasswordVariables {
  userId: number;
  payload: ResetOperatorPasswordPayload;
}
