import { describe, expect, it } from "vitest";

import {
  changeOwnPasswordSchema,
  createAdminUserSchema,
  editAdminUserSchema,
  resetOperatorPasswordSchema,
} from "@/lib/validation/adminUsersSchemas";

describe("adminUsersSchemas", () => {
  it("validates create staff user payload and rejects weak passwords or invalid emails", () => {
    expect(
      createAdminUserSchema.safeParse({
        name: "Nadia Rahman",
        email: "nadia@aethertech.com.bd",
        password: "StrongPassword123",
        role: "operator",
      }).success,
    ).toBe(true);

    expect(
      createAdminUserSchema.safeParse({
        name: "Nadia Rahman",
        email: "not-an-email",
        password: "StrongPassword123",
        role: "operator",
      }).success,
    ).toBe(false);

    expect(
      createAdminUserSchema.safeParse({
        name: "Nadia Rahman",
        email: "nadia@aethertech.com.bd",
        password: "short",
        role: "admin",
      }).success,
    ).toBe(false);
  });

  it("validates edit staff user payload", () => {
    expect(
      editAdminUserSchema.safeParse({
        name: "Karim Uddin",
        role: "admin",
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      editAdminUserSchema.safeParse({
        name: "K",
        role: "operator",
        is_active: false,
      }).success,
    ).toBe(false);
  });

  it("validates reset operator password confirmation", () => {
    expect(
      resetOperatorPasswordSchema.safeParse({
        new_password: "NewOperatorPassword1",
        confirm_password: "NewOperatorPassword1",
      }).success,
    ).toBe(true);

    expect(
      resetOperatorPasswordSchema.safeParse({
        new_password: "NewOperatorPassword1",
        confirm_password: "DifferentPassword2",
      }).success,
    ).toBe(false);
  });

  it("validates change own password rules", () => {
    expect(
      changeOwnPasswordSchema.safeParse({
        current_password: "OldPassword123",
        new_password: "NewPassword456",
        confirm_password: "NewPassword456",
      }).success,
    ).toBe(true);

    expect(
      changeOwnPasswordSchema.safeParse({
        current_password: "SamePassword123",
        new_password: "SamePassword123",
        confirm_password: "SamePassword123",
      }).success,
    ).toBe(false);

    expect(
      changeOwnPasswordSchema.safeParse({
        current_password: "OldPassword123",
        new_password: "NewPassword456",
        confirm_password: "MismatchPassword",
      }).success,
    ).toBe(false);
  });
});
