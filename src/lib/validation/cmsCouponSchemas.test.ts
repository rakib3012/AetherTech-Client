import { describe, expect, it } from "vitest";

import {
  adminReviewFormSchema,
  bannerFormSchema,
  cmsPageFormSchema,
  contactFormSchema,
  couponFormSchema,
  faqFormSchema,
} from "@/lib/validation/cmsCouponSchemas";

describe("cmsCouponSchemas", () => {
  it("validates a valid percent coupon", () => {
    const result = couponFormSchema.safeParse({
      name: "Eid Tech Sale",
      code: "EID2026",
      type: "percent",
      value: "15",
      max_discount: "500",
      min_order: "1000",
      usage_limit: "100",
      expires_at: "",
      is_active: true,
    });
    expect(result.success).toBe(true);
  });

  it("allows blank min_order on coupons", () => {
    const result = couponFormSchema.safeParse({
      name: "No Min Fixed",
      code: "NOMIN100",
      type: "fixed",
      value: "100",
      max_discount: "",
      min_order: "",
      usage_limit: "",
      expires_at: "",
      is_active: true,
    });
    expect(result.success).toBe(true);
  });

  it("rejects percent coupon over 100", () => {
    const result = couponFormSchema.safeParse({
      name: "Too High",
      code: "HIGH150",
      type: "percent",
      value: "150",
      max_discount: "",
      min_order: "0",
      usage_limit: "",
      expires_at: "",
      is_active: true,
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid coupon code characters", () => {
    const result = couponFormSchema.safeParse({
      name: "Bad Code",
      code: "BAD CODE!",
      type: "fixed",
      value: "100",
      max_discount: "",
      min_order: "0",
      usage_limit: "",
      expires_at: "",
      is_active: true,
    });
    expect(result.success).toBe(false);
  });

  it("validates banner, page, faq, and admin review schemas", () => {
    expect(
      bannerFormSchema.safeParse({
        title: "Hero Banner",
        subtitle: "New arrivals",
        image_url: "https://example.com/banner.jpg",
        link_url: "/shop",
        placement: "hero",
        sort_order: 1,
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      cmsPageFormSchema.safeParse({
        title: "About AetherTech",
        content: "Trusted electronics store in Bangladesh.",
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      faqFormSchema.safeParse({
        question: "Do you offer Cash on Delivery?",
        answer: "Yes, COD is available nationwide.",
        category: "Delivery",
        sort_order: 0,
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      adminReviewFormSchema.safeParse({
        product_id: 12,
        name: "Tanvir Ahmed",
        rating: 5,
        text: "Fast delivery and genuine product.",
        order_id: "45",
        is_active: true,
      }).success,
    ).toBe(true);

    expect(
      adminReviewFormSchema.safeParse({
        product_id: 12,
        name: "Tanvir Ahmed",
        rating: 6,
        text: "Out of range rating",
        order_id: "",
        is_active: true,
      }).success,
    ).toBe(false);
  });

  it("validates contact form with BD phone and optional honeypot", () => {
    expect(
      contactFormSchema.safeParse({
        name: "Rakib Hasan",
        phone: "01712345678",
        message: "Do you have warranty on SSDs?",
        website: "",
      }).success,
    ).toBe(true);

    expect(
      contactFormSchema.safeParse({
        name: "Rakib Hasan",
        phone: "12345",
        message: "Do you have warranty on SSDs?",
      }).success,
    ).toBe(false);
  });
});
