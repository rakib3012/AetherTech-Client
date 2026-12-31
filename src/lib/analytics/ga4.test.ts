import { afterEach, describe, expect, it, vi } from "vitest";

import { isValidGa4MeasurementId, trackGa4Event } from "@/lib/analytics/ga4";

describe("ga4 analytics helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("isValidGa4MeasurementId", () => {
    it("accepts valid GA4 measurement IDs", () => {
      expect(isValidGa4MeasurementId("G-ABCD1234")).toBe(true);
      expect(isValidGa4MeasurementId("  G-1234567890  ")).toBe(true);
    });

    it("rejects empty, malformed, or unsafe measurement IDs", () => {
      expect(isValidGa4MeasurementId("")).toBe(false);
      expect(isValidGa4MeasurementId("G-123")).toBe(false);
      expect(isValidGa4MeasurementId("UA-123456-1")).toBe(false);
      expect(isValidGa4MeasurementId("g-abcd1234")).toBe(false);
      expect(isValidGa4MeasurementId("G-ABCD12');alert(1);//")).toBe(false);
    });
  });

  describe("trackGa4Event", () => {
    it("fires gtag event on storefront routes", () => {
      const gtag = vi.fn();
      vi.stubGlobal("window", {
        location: { pathname: "/products/usb-c-hub" },
        gtag,
      });

      trackGa4Event("view_item", {
        currency: "BDT",
        value: 2200,
        items: [{ item_id: "AT-HUB-002", item_name: "USB-C Hub", price: 2200, quantity: 1 }],
      });

      expect(gtag).toHaveBeenCalledTimes(1);
      expect(gtag).toHaveBeenCalledWith("event", "view_item", {
        currency: "BDT",
        value: 2200,
        items: [{ item_id: "AT-HUB-002", item_name: "USB-C Hub", price: 2200, quantity: 1 }],
      });
    });

    it("skips completely on /admin routes", () => {
      const gtag = vi.fn();
      vi.stubGlobal("window", {
        location: { pathname: "/admin/settings" },
        gtag,
      });

      trackGa4Event("purchase", { currency: "BDT", value: 2500 });
      expect(gtag).not.toHaveBeenCalled();
    });

    it("does not throw if gtag throws or is unavailable", () => {
      vi.stubGlobal("window", {
        location: { pathname: "/checkout" },
        gtag: () => {
          throw new Error("Blocked by browser extension");
        },
      });

      expect(() =>
        trackGa4Event("begin_checkout", { currency: "BDT", value: 1500 }),
      ).not.toThrow();
    });
  });
});
