import { describe, expect, it } from "vitest";

import {
  adminSettingsFormSchema,
  type AdminSettingsFormValues,
} from "@/lib/validation/settingsSchema";

const VALID_INPUT: AdminSettingsFormValues = {
  announcement_bar_enabled: true,
  announcement_bar_text: "Free delivery on orders over ৳5,000!",
  contact_phone: "01712345678",
  contact_whatsapp: "8801712345678",
  contact_email: "support@aethertech.com.bd",
  whatsapp_order_template: "Hi, I want to confirm my order #{order_number}.",
  whatsapp_support_template: "Hi AetherTech support, I need help.",
  delivery_rate_dhaka: "70.00",
  delivery_rate_outside_dhaka: "130.00",
  free_delivery_threshold: "5000.00",
  soft_lock_reserve_window_minutes: 30,
  soft_lock_low_stock_threshold: 5,
  duplicate_order_window_hours: 24,
  auto_confirm_low_risk: false,
  incomplete_order_throttle_seconds: 10,
  incomplete_order_retention_days: 30,
  meta_pixel_id: "123456789012345",
  meta_capi_enabled: false,
  meta_test_event_code: "",
  ga4_measurement_id: "G-ABCD123456",
  google_site_verification: "google-site-verification-token-123",
  backup_daily_retention: 14,
  backup_weekly_retention: 8,
};

describe("adminSettingsFormSchema", () => {
  it("accepts a valid settings payload", () => {
    const result = adminSettingsFormSchema.safeParse(VALID_INPUT);
    expect(result.success).toBe(true);
  });

  it("allows blank optional contact email and blank delivery rates", () => {
    const result = adminSettingsFormSchema.safeParse({
      ...VALID_INPUT,
      contact_email: "",
      delivery_rate_dhaka: "",
      delivery_rate_outside_dhaka: "",
      free_delivery_threshold: "0",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid contact email", () => {
    const result = adminSettingsFormSchema.safeParse({
      ...VALID_INPUT,
      contact_email: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative or non-decimal delivery rates and free delivery threshold", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        delivery_rate_dhaka: "-10",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        delivery_rate_outside_dhaka: "12.345",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        free_delivery_threshold: "",
      }).success,
    ).toBe(false);
  });

  it("enforces numeric ranges for soft lock and duplicate window", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        soft_lock_reserve_window_minutes: 0,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        soft_lock_reserve_window_minutes: 1441,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        soft_lock_low_stock_threshold: -1,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        soft_lock_low_stock_threshold: 1001,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        duplicate_order_window_hours: 0,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        duplicate_order_window_hours: 721,
      }).success,
    ).toBe(false);
  });

  it("enforces max length on announcement text", () => {
    const result = adminSettingsFormSchema.safeParse({
      ...VALID_INPUT,
      announcement_bar_text: "a".repeat(301),
    });
    expect(result.success).toBe(false);
  });

  it("validates auto_confirm_low_risk as a boolean", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        auto_confirm_low_risk: true,
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        auto_confirm_low_risk: "true",
      }).success,
    ).toBe(false);
  });

  it("enforces numeric ranges for incomplete checkout throttle and retention", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        incomplete_order_throttle_seconds: 2,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        incomplete_order_throttle_seconds: 121,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        incomplete_order_retention_days: 0,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        incomplete_order_retention_days: 366,
      }).success,
    ).toBe(false);
  });

  it("validates Meta Pixel ID, CAPI toggle, and test event code", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        meta_pixel_id: "",
        meta_capi_enabled: true,
        meta_test_event_code: "TEST12345",
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        meta_pixel_id: "1234",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        meta_pixel_id: "abc12345",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        meta_pixel_id: "1".repeat(31),
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        meta_test_event_code: "T".repeat(65),
      }).success,
    ).toBe(false);
  });

  it("validates GA4 Measurement ID and Google Search Console verification", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        ga4_measurement_id: "",
        google_site_verification: "",
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        ga4_measurement_id: "  g-abcd1234  ",
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        ga4_measurement_id: "UA-123456-1",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        ga4_measurement_id: "G-123",
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        google_site_verification: "x".repeat(129),
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        google_site_verification: 'abc<script>"test"',
      }).success,
    ).toBe(false);
  });

  it("enforces numeric ranges for backup daily and weekly retention", () => {
    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_daily_retention: 14,
        backup_weekly_retention: 8,
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_daily_retention: 1,
        backup_weekly_retention: 1,
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_daily_retention: 365,
        backup_weekly_retention: 104,
      }).success,
    ).toBe(true);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_daily_retention: 0,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_daily_retention: 366,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_weekly_retention: 0,
      }).success,
    ).toBe(false);

    expect(
      adminSettingsFormSchema.safeParse({
        ...VALID_INPUT,
        backup_weekly_retention: 105,
      }).success,
    ).toBe(false);
  });
});
