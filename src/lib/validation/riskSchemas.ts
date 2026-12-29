import { z } from "zod";

import { getBdPhoneValidationError } from "@/lib/validation/authSchemas";

const RATIO_DECIMAL_RE = /^\d{1,3}(\.\d{1,2})?$/;

const intRange = (min: number, max: number, label: string) =>
  z
    .number({ message: `Enter a whole number between ${min} and ${max}.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} must be ${max} or fewer.`);

export const phoneRiskEntrySchema = z.object({
  phone: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const error = getBdPhoneValidationError(value);
      if (error) {
        ctx.addIssue({
          code: "custom",
          message: error,
        });
      }
    }),
  reason: z
    .string()
    .trim()
    .min(2, "Reason must be at least 2 characters.")
    .max(500, "Reason must be 500 characters or fewer."),
});

export type PhoneRiskEntryFormValues = z.infer<typeof phoneRiskEntrySchema>;

export const riskRulesSchema = z
  .object({
    base_score: intRange(0, 100, "Base score"),
    delivered_order_delta: intRange(-100, 0, "Delivered order delta"),
    delivered_floor: intRange(-100, 0, "Delivered floor"),
    returned_or_fake_delta: intRange(0, 100, "Returned or fake delta"),
    returned_or_fake_cap: intRange(0, 100, "Returned or fake cap"),
    new_customer_high_value_points: intRange(
      0,
      100,
      "New customer high-value points",
    ),
    phone_multi_address_threshold: intRange(
      1,
      100,
      "Phone multi-address threshold",
    ),
    phone_multi_address_points: intRange(0, 100, "Phone multi-address points"),
    address_multi_phone_threshold: intRange(
      1,
      100,
      "Address multi-phone threshold",
    ),
    address_multi_phone_points: intRange(0, 100, "Address multi-phone points"),
    district_mismatch_points: intRange(0, 100, "District mismatch points"),
    quantity_limit: intRange(1, 1000, "Quantity limit"),
    high_quantity_points: intRange(0, 100, "High quantity points"),
    late_night_min_items: intRange(1, 100, "Late-night minimum items"),
    late_night_points: intRange(0, 100, "Late-night points"),
    ip_multi_phone_threshold: intRange(1, 100, "IP multi-phone threshold"),
    ip_multi_phone_points: intRange(0, 100, "IP multi-phone points"),
    external_ratio_threshold: z
      .string()
      .trim()
      .refine(
        (value) => {
          if (!RATIO_DECIMAL_RE.test(value)) return false;
          const numeric = Number(value);
          return numeric >= 0 && numeric <= 100;
        },
        {
          message:
            "Enter a percentage between 0 and 100 with up to 2 decimal places.",
        },
      ),
    low_external_ratio_points: intRange(0, 100, "Low external ratio points"),
    strict_mode: z.boolean(),
    strict_mode_no_record_points: intRange(
      0,
      100,
      "Strict mode no-record points",
    ),
    duplicate_override_points: intRange(0, 100, "Duplicate override points"),
    low_band_max: intRange(0, 98, "Low band max"),
    medium_band_max: intRange(1, 99, "Medium band max"),
    fake_blacklist_threshold: intRange(1, 100, "Fake blacklist threshold"),
  })
  .superRefine((values, ctx) => {
    if (values.low_band_max >= values.medium_band_max) {
      ctx.addIssue({
        code: "custom",
        path: ["low_band_max"],
        message: "Low band max must be less than medium band max.",
      });
    }
  });

export type RiskRulesFormValues = z.infer<typeof riskRulesSchema>;
