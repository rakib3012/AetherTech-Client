import { z } from "zod";

import { getBdPhoneValidationError } from "@/lib/validation/authSchemas";

export const trackOrderSchema = z.object({
  order_number: z
    .string()
    .trim()
    .min(1, "Enter your Order ID.")
    .max(64, "Order ID is too long."),
  phone: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      const error = getBdPhoneValidationError(value);
      if (error) {
        ctx.addIssue({ code: "custom", message: error });
      }
    }),
});

export type TrackOrderFormValues = z.infer<typeof trackOrderSchema>;
