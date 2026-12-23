import { describe, expect, it } from "vitest";

import {
  buildVariantLabel,
  buildWhatsAppUrl,
  canEditCustomerFields,
  formatBdt,
  formatDhakaDateTime,
  getAllowedTransitions,
} from "@/lib/orders/adminOrderState";

const operatorPermissions = [
  "order:view",
  "order:update_status",
  "order:cancel",
  "order:mark_fake",
  "order:edit",
  "order:dispatch",
  "order:record_return",
];

const adminPermissions = [
  ...operatorPermissions,
  "order:confirm_high_value",
  "order:create_custom",
  "order:export",
];

describe("getAllowedTransitions", () => {
  it("returns state-machine targets for each status", () => {
    expect(getAllowedTransitions("Pending", "1000.00", adminPermissions)).toEqual([
      "Confirmed",
      "Hold",
      "Cancelled",
      "Fake",
    ]);
    expect(getAllowedTransitions("Confirmed", "1000.00", adminPermissions)).toEqual([
      "Sent to courier",
      "Hold",
      "Cancelled",
    ]);
    expect(getAllowedTransitions("Sent to courier", "1000.00", adminPermissions)).toEqual([
      "Shipped",
      "Delivered",
      "Returned",
      "Hold",
      "Cancelled",
    ]);
    expect(getAllowedTransitions("Shipped", "1000.00", adminPermissions)).toEqual([
      "Delivered",
      "Returned",
      "Hold",
    ]);
    expect(getAllowedTransitions("Delivered", "1000.00", adminPermissions)).toEqual([]);
    expect(getAllowedTransitions("Cancelled", "1000.00", adminPermissions)).toEqual([]);
  });

  it("hides high-value Confirm from operators but keeps it for admins", () => {
    expect(getAllowedTransitions("Pending", "9999.99", operatorPermissions)).toContain(
      "Confirmed",
    );
    expect(getAllowedTransitions("Pending", "10000.00", operatorPermissions)).not.toContain(
      "Confirmed",
    );
    expect(getAllowedTransitions("Pending", "30000.00", adminPermissions)).toContain(
      "Confirmed",
    );
  });
});

describe("admin order presentation helpers", () => {
  it("formats BDT amounts with two decimals", () => {
    expect(formatBdt("1234.5")).toBe("৳1,234.50");
    expect(formatBdt("1000000.00")).toBe("৳1,000,000.00");
    expect(formatBdt("0")).toBe("৳0.00");
  });

  it("formats UTC timestamps in Asia/Dhaka", () => {
    const text = formatDhakaDateTime("2026-12-21T10:00:00Z");
    expect(text).toContain("21 Dec 2026");
    expect(text).toContain("4:00");
  });

  it("restricts customer field edits to non-operators", () => {
    expect(canEditCustomerFields("operator")).toBe(false);
    expect(canEditCustomerFields("admin")).toBe(true);
    expect(canEditCustomerFields("super_admin")).toBe(true);
  });

  it("builds WhatsApp links from local and international numbers", () => {
    expect(buildWhatsAppUrl("01712345678")).toBe("https://wa.me/8801712345678");
    expect(buildWhatsAppUrl("+8801811111111")).toBe("https://wa.me/8801811111111");
  });

  it("builds readable variant labels", () => {
    expect(buildVariantLabel({ color: "Black", Storage: "256GB" }, "SKU-1")).toBe(
      "color: Black, Storage: 256GB · SKU-1",
    );
    expect(buildVariantLabel({}, "SKU-1")).toBe("SKU-1");
  });
});
