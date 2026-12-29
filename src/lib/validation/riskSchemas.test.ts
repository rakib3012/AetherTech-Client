import { describe, expect, it } from "vitest";

import {
  phoneRiskEntrySchema,
  riskRulesSchema,
  type RiskRulesFormValues,
} from "@/lib/validation/riskSchemas";

const VALID_RULES: RiskRulesFormValues = {
  base_score: 20,
  delivered_order_delta: -10,
  delivered_floor: -30,
  returned_or_fake_delta: 25,
  returned_or_fake_cap: 50,
  new_customer_high_value_points: 15,
  phone_multi_address_threshold: 3,
  phone_multi_address_points: 15,
  address_multi_phone_threshold: 3,
  address_multi_phone_points: 15,
  district_mismatch_points: 10,
  quantity_limit: 5,
  high_quantity_points: 10,
  late_night_min_items: 3,
  late_night_points: 10,
  ip_multi_phone_threshold: 3,
  ip_multi_phone_points: 15,
  external_ratio_threshold: "60.00",
  low_external_ratio_points: 20,
  strict_mode: false,
  strict_mode_no_record_points: 10,
  duplicate_override_points: 20,
  low_band_max: 39,
  medium_band_max: 69,
  fake_blacklist_threshold: 2,
};

describe("phoneRiskEntrySchema", () => {
  it("accepts a valid 11-digit Bangladesh mobile number and reason", () => {
    const result = phoneRiskEntrySchema.safeParse({
      phone: "01712345678",
      reason: "Repeated fake COD orders",
    });
    expect(result.success).toBe(true);
  });

  it("rejects phone numbers that are not 11 digits or do not start with 013-019", () => {
    expect(
      phoneRiskEntrySchema.safeParse({
        phone: "017123456",
        reason: "Short number",
      }).success,
    ).toBe(false);

    expect(
      phoneRiskEntrySchema.safeParse({
        phone: "01112345678",
        reason: "Invalid operator prefix",
      }).success,
    ).toBe(false);
  });

  it("rejects blank or overly short reasons", () => {
    expect(
      phoneRiskEntrySchema.safeParse({
        phone: "01812345678",
        reason: "a",
      }).success,
    ).toBe(false);
  });
});

describe("riskRulesSchema", () => {
  it("accepts valid PRD 6.5 risk rules", () => {
    expect(riskRulesSchema.safeParse(VALID_RULES).success).toBe(true);
  });

  it("rejects low_band_max greater than or equal to medium_band_max", () => {
    const equalResult = riskRulesSchema.safeParse({
      ...VALID_RULES,
      low_band_max: 50,
      medium_band_max: 50,
    });
    expect(equalResult.success).toBe(false);

    const higherResult = riskRulesSchema.safeParse({
      ...VALID_RULES,
      low_band_max: 70,
      medium_band_max: 69,
    });
    expect(higherResult.success).toBe(false);
  });

  it("rejects medium_band_max >= 100", () => {
    expect(
      riskRulesSchema.safeParse({
        ...VALID_RULES,
        medium_band_max: 100,
      }).success,
    ).toBe(false);
  });

  it("rejects fake_blacklist_threshold < 1", () => {
    expect(
      riskRulesSchema.safeParse({
        ...VALID_RULES,
        fake_blacklist_threshold: 0,
      }).success,
    ).toBe(false);
  });

  it("rejects invalid weight signs and out-of-range external ratio threshold", () => {
    expect(
      riskRulesSchema.safeParse({
        ...VALID_RULES,
        delivered_order_delta: 5,
      }).success,
    ).toBe(false);

    expect(
      riskRulesSchema.safeParse({
        ...VALID_RULES,
        returned_or_fake_delta: -5,
      }).success,
    ).toBe(false);

    expect(
      riskRulesSchema.safeParse({
        ...VALID_RULES,
        external_ratio_threshold: "105.00",
      }).success,
    ).toBe(false);
  });
});
