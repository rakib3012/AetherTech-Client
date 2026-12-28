import { z } from "zod";

import { isValidBdPhone } from "@/lib/validation/authSchemas";

const optionalPositiveNumberString = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || (!Number.isNaN(Number(value)) && Number(value) > 0),
    { message: "Must be a positive number." },
  );

const optionalNonNegativeNumberString = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= 0),
    { message: "Must be 0 or greater." },
  );

const optionalPositiveIntString = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (/^\d+$/.test(value) && Number.parseInt(value, 10) >= 1),
    { message: "Must be a whole number of at least 1." },
  );

export const couponFormSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
    code: z
      .string()
      .trim()
      .min(2, "Code must be at least 2 characters.")
      .max(60)
      .regex(/^[A-Za-z0-9_-]+$/, "Code may only contain letters, numbers, - and _."),
    type: z.enum(["fixed", "percent"]),
    value: z
      .string()
      .trim()
      .refine((v) => v !== "" && !Number.isNaN(Number(v)) && Number(v) > 0, {
        message: "Discount value must be greater than 0.",
      }),
    max_discount: optionalPositiveNumberString,
    min_order: optionalNonNegativeNumberString,
    usage_limit: optionalPositiveIntString,
    expires_at: z.string().trim(),
    is_active: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.type === "percent" && Number(data.value) > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["value"],
        message: "Percentage discount cannot exceed 100.",
      });
    }
  });

export type CouponFormValues = z.infer<typeof couponFormSchema>;

export const bannerFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  subtitle: z.string().trim().max(300),
  image_url: z.string().trim().min(1, "Image URL is required.").max(500),
  link_url: z.string().trim().max(500),
  placement: z.enum(["hero", "promo"]),
  sort_order: z.number().int().min(0, "Sort order must be 0 or greater."),
  is_active: z.boolean(),
});

export type BannerFormValues = z.infer<typeof bannerFormSchema>;

export const cmsPageFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200),
  content: z.string().trim().min(1, "Content is required."),
  is_active: z.boolean(),
});

export type CmsPageFormValues = z.infer<typeof cmsPageFormSchema>;

export const faqFormSchema = z.object({
  question: z.string().trim().min(3, "Question is required.").max(300),
  answer: z.string().trim().min(3, "Answer is required."),
  category: z.string().trim().max(100),
  sort_order: z.number().int().min(0, "Sort order must be 0 or greater."),
  is_active: z.boolean(),
});

export type FaqFormValues = z.infer<typeof faqFormSchema>;

export const adminReviewFormSchema = z.object({
  product_id: z.number().int().min(1, "Valid product ID is required."),
  name: z.string().trim().min(2, "Reviewer name must be at least 2 characters.").max(120),
  rating: z.number().int().min(1, "Rating must be 1–5.").max(5, "Rating must be 1–5."),
  text: z.string().trim().min(3, "Review text is required.").max(2000),
  order_id: optionalPositiveIntString,
  is_active: z.boolean(),
});

export type AdminReviewFormValues = z.infer<typeof adminReviewFormSchema>;

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidBdPhone, {
      message: "Enter a valid 11-digit Bangladesh phone number (01XXXXXXXXX).",
    }),
  message: z
    .string()
    .trim()
    .min(5, "Message must be at least 5 characters.")
    .max(2000, "Message must be 2000 characters or fewer."),
  website: z.string().optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
