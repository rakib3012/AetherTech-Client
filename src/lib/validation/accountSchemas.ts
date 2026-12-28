import { z } from "zod";

export const customerProfileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || z.string().email().safeParse(value).success,
      {
        message: "Enter a valid email address.",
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
    .min(2, "District must be at least 2 characters.")
    .max(120, "District must be 120 characters or fewer."),
  thana: z
    .string()
    .trim()
    .min(2, "Thana or upazila must be at least 2 characters.")
    .max(120, "Thana must be 120 characters or fewer."),
  address: z
    .string()
    .trim()
    .min(3, "Full address must be at least 3 characters.")
    .max(1000, "Address must be 1000 characters or fewer."),
  is_default: z.boolean(),
});

export type CustomerAddressFormValues = z.infer<typeof customerAddressSchema>;

export const orderCancelRequestSchema = z.object({
  reason: z
    .string()
    .trim()
    .max(500, "Reason must be 500 characters or fewer."),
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
