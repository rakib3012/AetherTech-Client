import { describe, expect, it } from "vitest";

import { checkoutSchema } from "@/lib/validation/checkoutSchema";

const validValues = {
  name: "Rakib Hasan",
  phone: "01712345678",
  district: "Dhaka",
  thana: "Dhanmondi",
  address: "House 12, Road 5",
  note: "",
  offersOptIn: false,
};

describe("checkout schema", () => {
  it("accepts a complete guest checkout form", () => {
    expect(checkoutSchema.safeParse(validValues).success).toBe(true);
  });

  it("accepts a district regardless of casing", () => {
    expect(
      checkoutSchema.safeParse({ ...validValues, district: "  dhaka " }).success,
    ).toBe(true);
  });

  it("rejects invalid phone numbers", () => {
    expect(checkoutSchema.safeParse({ ...validValues, phone: "01112345678" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validValues, phone: "0171234" }).success).toBe(false);
  });

  it("rejects a district that is not in the list", () => {
    expect(
      checkoutSchema.safeParse({ ...validValues, district: "Atlantis" }).success,
    ).toBe(false);
  });

  it("requires thana and address", () => {
    expect(checkoutSchema.safeParse({ ...validValues, thana: "   " }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validValues, address: "" }).success).toBe(false);
  });

  it("rejects a name shorter than two characters", () => {
    expect(checkoutSchema.safeParse({ ...validValues, name: "R" }).success).toBe(false);
  });
});
