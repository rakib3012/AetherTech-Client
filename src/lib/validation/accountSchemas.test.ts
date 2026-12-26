import { describe, expect, it } from "vitest";

import {
  customerAddressSchema,
  customerProfileUpdateSchema,
  getVisibleTrustBadge,
  orderCancelRequestSchema,
} from "@/lib/validation/accountSchemas";

describe("customerProfileUpdateSchema", () => {
  it("accepts valid name with empty or valid email", () => {
    expect(
      customerProfileUpdateSchema.safeParse({
        name: "Rakib Hasan",
        email: "",
      }).success,
    ).toBe(true);

    expect(
      customerProfileUpdateSchema.safeParse({
        name: "Rakib Hasan",
        email: "rakib@example.com",
      }).success,
    ).toBe(true);
  });

  it("rejects short name or malformed email", () => {
    expect(
      customerProfileUpdateSchema.safeParse({
        name: "R",
        email: "",
      }).success,
    ).toBe(false);

    expect(
      customerProfileUpdateSchema.safeParse({
        name: "Rakib Hasan",
        email: "not-an-email",
      }).success,
    ).toBe(false);
  });
});

describe("customerAddressSchema", () => {
  it("accepts valid Bangladesh delivery address", () => {
    expect(
      customerAddressSchema.safeParse({
        district: "Dhaka",
        thana: "Dhanmondi",
        address: "House 12, Road 4, Dhanmondi",
        is_default: true,
      }).success,
    ).toBe(true);
  });

  it("rejects missing or too-short fields", () => {
    expect(
      customerAddressSchema.safeParse({
        district: "D",
        thana: "Dhanmondi",
        address: "House 12",
        is_default: false,
      }).success,
    ).toBe(false);

    expect(
      customerAddressSchema.safeParse({
        district: "Dhaka",
        thana: "",
        address: "House 12",
        is_default: false,
      }).success,
    ).toBe(false);

    expect(
      customerAddressSchema.safeParse({
        district: "Dhaka",
        thana: "Mirpur",
        address: "ab",
        is_default: false,
      }).success,
    ).toBe(false);
  });
});

describe("orderCancelRequestSchema", () => {
  it("accepts empty reason and reasons up to 500 chars", () => {
    expect(orderCancelRequestSchema.safeParse({ reason: "" }).success).toBe(true);
    expect(
      orderCancelRequestSchema.safeParse({ reason: "Ordered the wrong color." })
        .success,
    ).toBe(true);
    expect(
      orderCancelRequestSchema.safeParse({ reason: "a".repeat(500) }).success,
    ).toBe(true);
  });

  it("rejects reasons longer than 500 characters", () => {
    expect(
      orderCancelRequestSchema.safeParse({ reason: "a".repeat(501) }).success,
    ).toBe(false);
  });
});

describe("getVisibleTrustBadge", () => {
  it("returns badge only for Trusted and VIP", () => {
    expect(getVisibleTrustBadge("Trusted")).toBe("Trusted");
    expect(getVisibleTrustBadge("VIP")).toBe("VIP");
  });

  it("returns null for New, Flagged, and any other value", () => {
    expect(getVisibleTrustBadge("New")).toBeNull();
    expect(getVisibleTrustBadge("Flagged")).toBeNull();
    expect(getVisibleTrustBadge("trusted")).toBeNull();
    expect(getVisibleTrustBadge("")).toBeNull();
  });
});
