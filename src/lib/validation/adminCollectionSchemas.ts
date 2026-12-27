import { z } from "zod";

const nonNegativeIntString = z
  .string()
  .trim()
  .refine((value) => /^\d+$/.test(value), {
    message: "Enter a whole number of 0 or greater.",
  });

export const adminCollectionFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Collection name must be at least 2 characters.")
      .max(140, "Collection name must be 140 characters or fewer."),
    slug: z
      .string()
      .trim()
      .max(160, "Slug must be 160 characters or fewer."),
    banner_url: z
      .string()
      .trim()
      .max(500, "Banner URL must be 500 characters or fewer."),
    description: z.string(),
    starts_at: z.string().trim(),
    ends_at: z.string().trim(),
    is_active: z.boolean(),
    show_on_home: z.boolean(),
    home_position: nonNegativeIntString,
    seo_title: z
      .string()
      .trim()
      .max(160, "SEO title must be 160 characters or fewer."),
    seo_description: z
      .string()
      .trim()
      .max(320, "SEO description must be 320 characters or fewer."),
  })
  .superRefine((data, ctx) => {
    if (data.starts_at && data.ends_at) {
      const start = new Date(data.starts_at).getTime();
      const end = new Date(data.ends_at).getTime();
      if (!Number.isNaN(start) && !Number.isNaN(end) && end < start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["ends_at"],
          message: "End date must be on or after the start date.",
        });
      }
    }
  });

export type AdminCollectionFormValues = z.infer<typeof adminCollectionFormSchema>;
