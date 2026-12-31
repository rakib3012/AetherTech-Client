import { afterEach, describe, expect, it, vi } from "vitest";

import {
  generateMetaEventId,
  isAdminPath,
  isValidMetaPixelId,
  readMetaBrowserCookies,
  trackMetaEvent,
} from "@/lib/analytics/metaPixel";

describe("metaPixel analytics helpers", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("isValidMetaPixelId", () => {
    it("accepts 5 to 30 digit numeric pixel IDs", () => {
      expect(isValidMetaPixelId("12345")).toBe(true);
      expect(isValidMetaPixelId("123456789012345")).toBe(true);
    });

    it("rejects empty, short, or non-numeric pixel IDs", () => {
      expect(isValidMetaPixelId("")).toBe(false);
      expect(isValidMetaPixelId("1234")).toBe(false);
      expect(isValidMetaPixelId("12345');alert(1);//")).toBe(false);
    });
  });

  describe("isAdminPath", () => {
    it("returns true for /admin and nested admin routes", () => {
      expect(isAdminPath("/admin")).toBe(true);
      expect(isAdminPath("/admin/orders")).toBe(true);
      expect(isAdminPath("/admin/settings")).toBe(true);
    });

    it("returns false for storefront routes", () => {
      expect(isAdminPath("/")).toBe(false);
      expect(isAdminPath("/checkout")).toBe(false);
      expect(isAdminPath("/shop")).toBe(false);
      expect(isAdminPath("/administrator")).toBe(false);
    });
  });

  describe("readMetaBrowserCookies", () => {
    it("parses _fbp and _fbc cookies accurately", () => {
      const cookies =
        "theme=dark; _fbp=fb.1.1735622000000.1234567890; _fbc=fb.1.1735622000000.IwAR0Example=123; csrftoken=abc";
      expect(readMetaBrowserCookies(cookies)).toEqual({
        fbp: "fb.1.1735622000000.1234567890",
        fbc: "fb.1.1735622000000.IwAR0Example=123",
      });
    });

    it("returns null values when cookies are absent or empty", () => {
      expect(readMetaBrowserCookies("theme=dark; csrftoken=abc")).toEqual({
        fbp: null,
        fbc: null,
      });
      expect(readMetaBrowserCookies("")).toEqual({
        fbp: null,
        fbc: null,
      });
    });
  });

  describe("generateMetaEventId", () => {
    it("generates unique prefixed event IDs", () => {
      const first = generateMetaEventId("purchase");
      const second = generateMetaEventId("purchase");
      expect(first.startsWith("purchase-")).toBe(true);
      expect(second.startsWith("purchase-")).toBe(true);
      expect(first).not.toBe(second);
    });
  });

  describe("trackMetaEvent", () => {
    it("fires fbq with eventID on storefront checkout path", () => {
      const fbq = vi.fn();
      vi.stubGlobal("window", {
        location: { pathname: "/checkout" },
        fbq,
      });

      trackMetaEvent(
        "Purchase",
        { currency: "BDT", value: 2560, order_id: "AT-1234ABCD" },
        "purchase-evt-1",
      );

      expect(fbq).toHaveBeenCalledTimes(1);
      expect(fbq).toHaveBeenCalledWith(
        "track",
        "Purchase",
        { currency: "BDT", value: 2560, order_id: "AT-1234ABCD" },
        { eventID: "purchase-evt-1" },
      );
    });

    it("skips completely on admin routes", () => {
      const fbq = vi.fn();
      vi.stubGlobal("window", {
        location: { pathname: "/admin/orders" },
        fbq,
      });

      trackMetaEvent("Purchase", { currency: "BDT", value: 2560 }, "evt-1");
      expect(fbq).not.toHaveBeenCalled();
    });

    it("does not throw if fbq is missing or blocked", () => {
      vi.stubGlobal("window", {
        location: { pathname: "/checkout" },
        fbq: () => {
          throw new Error("Blocked by ad blocker");
        },
      });

      expect(() =>
        trackMetaEvent("InitiateCheckout", { currency: "BDT", value: 1500 }),
      ).not.toThrow();
    });
  });
});
