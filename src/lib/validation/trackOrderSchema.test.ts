import { describe, expect, it } from "vitest";

import { trackOrderSchema } from "@/lib/validation/trackOrderSchema";

describe("track order schema", () => {
  it("accepts a valid order number and 11-digit Bangladesh mobile number", () => {
    const result = trackOrderSchema.safeParse({
      order_number: "  AT-20260401-0001  ",
      phone: "01712345678",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.order_number).toBe("AT-20260401-0001");
      expect(result.data.phone).toBe("01712345678");
    }
  });

  it("accepts all valid Bangladesh mobile operator prefixes 013-019", () => {
    for (const prefix of ["013", "014", "015", "016", "017", "018", "019"]) {
      const result = trackOrderSchema.safeParse({
        order_number: "AT-12345",
        phone: `${prefix}12345678`,
      });
      expect(result.success).toBe(true);
    }
  });

  it("rejects empty or whitespace-only order numbers", () => {
    expect(
      trackOrderSchema.safeParse({ order_number: "", phone: "01712345678" }).success,
    ).toBe(false);
    expect(
      trackOrderSchema.safeParse({ order_number: "   ", phone: "01712345678" }).success,
    ).toBe(false);
  });

  it("rejects phone numbers that are not 11 digits", () => {
    const shortResult = trackOrderSchema.safeParse({
      order_number: "AT-12345",
      phone: "0171234",
    });
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      expect(shortResult.error.issues[0]?.message).toBe(
        "Phone number must be 11 digits.",
      );
    }

    const longResult = trackOrderSchema.safeParse({
      order_number: "AT-12345",
      phone: "017123456789",
    });
    expect(longResult.success).toBe(false);
  });

  it("rejects invalid prefixes and non-digit phone numbers", () => {
    expect(
      trackOrderSchema.safeParse({ order_number: "AT-12345", phone: "01112345678" })
        .success,
    ).toBe(false);
    expect(
      trackOrderSchema.safeParse({ order_number: "AT-12345", phone: "0171234567a" })
        .success,
    ).toBe(false);
  });
});
