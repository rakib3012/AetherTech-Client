import { describe, expect, it } from "vitest";

import {
  createCartValidationPayload,
  formatPaisaToDecimal,
  getCartValidationSignature,
  getDiscountBreakdown,
  parseMoneyToPaisa,
} from "@/lib/store/cartValidation";

describe("cart validation payload", () => {
  it("sends only variant identifiers, quantities, and the selected delivery zone", () => {
    expect(
      createCartValidationPayload(
        [
          { variantId: 12, quantity: 2 },
          { variantId: 24, quantity: 1 },
        ],
        "outside_dhaka",
      ),
    ).toEqual({
      delivery_zone: "outside_dhaka",
      items: [
        { variant_id: 12, quantity: 2 },
        { variant_id: 24, quantity: 1 },
      ],
    });
  });

  it("changes the validation signature when zone or cart contents change", () => {
    const items = [{ variantId: 12, quantity: 1 }];
    const dhaka = createCartValidationPayload(items, "dhaka");
    const outsideDhaka = createCartValidationPayload(items, "outside_dhaka");

    expect(getCartValidationSignature(dhaka)).not.toBe(
      getCartValidationSignature(outsideDhaka),
    );
    expect(
      getCartValidationSignature(
        createCartValidationPayload([{ variantId: 12, quantity: 2 }], "dhaka"),
      ),
    ).not.toBe(getCartValidationSignature(dhaka));
  });

  it("splits total discount into offer and coupon discounts using exact integer paisa math", () => {
    expect(parseMoneyToPaisa("21500.75")).toBe(2150075);
    expect(parseMoneyToPaisa("19.5")).toBe(1950);
    expect(formatPaisaToDecimal(1950025)).toBe("19500.25");

    expect(getDiscountBreakdown("21500.00", "2000.00")).toEqual({
      offerDiscountPaisa: 1950000,
      offerDiscount: "19500.00",
      couponDiscountPaisa: 200000,
      couponDiscount: "2000.00",
    });

    // Avoids float drift like 0.30 - 0.10 = 0.19999999999999998
    expect(getDiscountBreakdown("0.30", "0.10")).toEqual({
      offerDiscountPaisa: 20,
      offerDiscount: "0.20",
      couponDiscountPaisa: 10,
      couponDiscount: "0.10",
    });

    // Clamps offer discount at 0 if coupon discount >= total discount
    expect(getDiscountBreakdown("500.00", "600.00")).toEqual({
      offerDiscountPaisa: 0,
      offerDiscount: "0.00",
      couponDiscountPaisa: 60000,
      couponDiscount: "600.00",
    });
  });
});
