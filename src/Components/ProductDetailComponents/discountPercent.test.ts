import { describe, expect, it } from "vitest";

import { getDiscountPercent } from "@/Components/ProductDetailComponents/discountPercent";

describe("product discount presentation", () => {
  it("calculates a discount using decimal minor units", () => {
    expect(getDiscountPercent("1000.00", "900.00")).toBe("10");
    expect(getDiscountPercent("1000.00", "999.00")).toBe("0.1");
    expect(getDiscountPercent("100000000.00", "99999999.99")).toBe("less than 0.01");
  });

  it("does not show a discount when the offer is absent or not lower", () => {
    expect(getDiscountPercent("100.00", null)).toBeNull();
    expect(getDiscountPercent("100.00", "100.00")).toBeNull();
    expect(getDiscountPercent("100.00", "110.00")).toBeNull();
  });
});
