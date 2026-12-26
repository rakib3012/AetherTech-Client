import { z } from "zod";

import { en } from "@/lib/i18n/en";

export const customerProfileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, en.errors.invalidName)
    .max(120, en.account.errors.nameMax),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,
      {
        message: en.errors.invalidEmail,
      },
    ),
});

export type CustomerProfileUpdateFormValues = z.infer<
  typeof customerProfileUpdateSchema
>;

export const customerAddressSchema = z.object({
  district: z
    .string()
    .trim()
    .min(2, en.account.errors.districtMin)
    .max(120, en.account.errors.districtMax),
  thana: z
    .string()
    .trim()
    .min(2, en.account.errors.thanaMin)
    .max(120, en.account.errors.thanaMax),
  address: z
    .string()
    .trim()
    .min(3, en.account.errors.addressMin)
    .max(1000, en.account.errors.addressMax),
  is_default: z.boolean(),
});

export type CustomerAddressFormValues = z.infer<typeof customerAddressSchema>;

export const orderCancelRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, en.account.errors.cancelReasonMax),
});

export type OrderCancelRequestFormValues = z.infer<
  typeof orderCancelRequestSchema
>;

export type VisibleTrustBadge = "Trusted" | "VIP";

/**
 * PRD SF-10: Show trust badge ONLY for Trusted and VIP customers.
 * Never expose New, Flagged, or unknown internal trust levels on the storefront.
 */
export function getVisibleTrustBadge(
  trustLevel: string,
): VisibleTrustBadge | null {
  if (trustLevel === "Trusted" || trustLevel === "VIP") {
    return trustLevel;
  }
  return null;
}
