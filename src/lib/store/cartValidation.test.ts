import { describe, expect, it } from "vitest";

import {
  createCartValidationPayload,
  getCartValidationSignature,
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
});
