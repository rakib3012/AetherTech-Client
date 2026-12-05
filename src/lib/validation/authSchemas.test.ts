import { describe, expect, it } from "vitest";

import {
  adminLoginSchema,
  customerLoginSchema,
  customerRegisterSchema,
  getSafeAdminRedirect,
  getSafeCustomerRedirect,
  isValidBdPhone,
  normalizeBdPhoneInput,
} from "@/lib/validation/authSchemas";

describe("BD phone helpers", () => {
  it("normalizes +88, 88, spaces, and dashes", () => {
    expect(normalizeBdPhoneInput("+8801712345678")).toBe("01712345678");
    expect(normalizeBdPhoneInput("8801812345678")).toBe("01812345678");
    expect(normalizeBdPhoneInput("01912-345 678")).toBe("01912345678");
  });

  it("validates Bangladesh mobile operators 013-019", () => {
    expect(isValidBdPhone("01312345678")).toBe(true);
    expect(isValidBdPhone("+8801712345678")).toBe(true);
    expect(isValidBdPhone("01112345678")).toBe(false);
    expect(isValidBdPhone("0171234567")).toBe(false);
    expect(isValidBdPhone("not-a-phone")).toBe(false);
  });
});

describe("auth schemas", () => {
  it("validates admin login payloads", () => {
    expect(
      adminLoginSchema.safeParse({ email: "admin@aethertech.local", password: "secret" }).success,
    ).toBe(true);
    expect(adminLoginSchema.safeParse({ email: "bad-email", password: "secret" }).success).toBe(
      false,
    );
    expect(
      adminLoginSchema.safeParse({ email: "admin@aethertech.local", password: "" }).success,
    ).toBe(false);
  });

  it("validates customer login payloads", () => {
    expect(
      customerLoginSchema.safeParse({ identifier: "01712345678", password: "password123" }).success,
    ).toBe(true);
    expect(customerLoginSchema.safeParse({ identifier: "ab", password: "password123" }).success).toBe(
      false,
    );
  });

  it("validates customer registration payloads with optional email", () => {
    expect(
      customerRegisterSchema.safeParse({
        name: "Rakib Hasan",
        phone: "+8801712345678",
        email: "",
        password: "Password123",
      }).success,
    ).toBe(true);

    expect(
      customerRegisterSchema.safeParse({
        name: "Rakib Hasan",
        phone: "01712345678",
        email: "invalid-email",
        password: "Password123",
      }).success,
    ).toBe(false);

    expect(
      customerRegisterSchema.safeParse({
        name: "A",
        phone: "01112345678",
        email: "rakib@example.com",
        password: "short",
      }).success,
    ).toBe(false);
  });
});

describe("safe redirect helpers", () => {
  it("keeps safe customer paths and blocks open redirects or admin paths", () => {
    expect(getSafeCustomerRedirect("/account/orders?page=2")).toBe("/account/orders?page=2");
    expect(getSafeCustomerRedirect("https://evil.com")).toBe("/");
    expect(getSafeCustomerRedirect("//evil.com")).toBe("/");
    expect(getSafeCustomerRedirect("/\\evil.com")).toBe("/");
    expect(getSafeCustomerRedirect("/admin")).toBe("/");
    expect(getSafeCustomerRedirect("/admin/categories")).toBe("/");
    expect(getSafeCustomerRedirect("/login")).toBe("/");
  });

  it("keeps safe admin paths and blocks /admin/login or non-admin prefixes", () => {
    expect(getSafeAdminRedirect("/admin/categories?page=2")).toBe("/admin/categories?page=2");
    expect(getSafeAdminRedirect("/admin-evil")).toBe("/admin");
    expect(getSafeAdminRedirect("/admin\\evil")).toBe("/admin");
    expect(getSafeAdminRedirect("/admin/login")).toBe("/admin");
    expect(getSafeAdminRedirect("//evil.com")).toBe("/admin");
  });
});
