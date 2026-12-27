import { z } from "zod";

import { findDistrict } from "@/lib/data/bdLocations";
import { en } from "@/lib/i18n/en";
import { getBdPhoneValidationError } from "@/lib/validation/authSchemas";

export const checkoutSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, en.errors.invalidName)
    .max(120, en.checkout.errors.nameMax),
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
      message: en.checkout.errors.district,
    }),
  thana: z
    .string()
    .trim()
    .min(1, en.checkout.errors.thana)
    .max(120, en.checkout.errors.thanaMax),
  address: z
    .string()
    .trim()
    .min(1, en.checkout.errors.address)
    .max(1000, en.checkout.errors.addressMax),
  note: z.string().trim().max(1000, en.checkout.errors.noteMax),
  offersOptIn: z.boolean(),
});

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
