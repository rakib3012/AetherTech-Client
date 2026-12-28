import { z } from "zod";

import { findDistrict } from "@/lib/data/bdLocations";
import { getBdPhoneValidationError } from "@/lib/validation/authSchemas";

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name must be 120 characters or fewer."),
  phone: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const error = getBdPhoneValidationError(value);
      if (error) {
        ctx.addIssue({ code: "custom", message: error });
      }
    }),
  district: z
    .string()
    .trim()
    .refine((value) => findDistrict(value) !== null, {
      message: "Choose a district from the list.",
    }),
  thana: z
    .string()
    .trim()
    .min(1, "Thana or upazila is required.")
    .max(120, "Thana must be 120 characters or fewer."),
  address: z
    .string()
    .trim()
    .min(1, "Full address is required.")
    .max(1000, "Address must be 1000 characters or fewer."),
  note: z.string().trim().max(1000, "Note must be 1000 characters or fewer."),
  offersOptIn: z.boolean(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
