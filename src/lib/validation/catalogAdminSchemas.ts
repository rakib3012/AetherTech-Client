import { z } from "zod";

const nonNegativeIntString = z
  .string()
  .trim()
  .refine((value) => /^\d+$/.test(value), {
    message: "Sort order must be a whole number of 0 or greater.",
  });

const optionalPositiveIntString = z
  .string()
  .trim()
  .refine(
    (value) =>
      value === "" ||
      (/^\d+$/.test(value) && Number.parseInt(value, 10) >= 1),
    { message: "Must be a valid numeric ID." },
  );

const optionalSlugString = z
  .string()
  .trim()
  .max(140, "Slug must be 140 characters or fewer.")
  .refine((value) => value === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value), {
    message: "Slug may only contain lowercase letters, numbers, and hyphens.",
  });

const optionalImageUrlString = z
  .string()
  .trim()
  .max(500, "Image URL must be 500 characters or fewer.")
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/") ||
      value.startsWith("https://") ||
      value.startsWith("http://"),
    { message: "Image URL must start with https://, http://, or /." },
  );

export function parseAttributeOptions(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export const categoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters.")
    .max(120, "Category name must be 120 characters or fewer."),
  slug: optionalSlugString,
  parent_id: optionalPositiveIntString,
  image_url: optionalImageUrlString,
  sort_order: nonNegativeIntString,
  is_active: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

export const brandFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Brand name must be at least 2 characters.")
    .max(120, "Brand name must be 120 characters or fewer."),
  slug: optionalSlugString,
  image_url: optionalImageUrlString,
  sort_order: nonNegativeIntString,
  is_active: z.boolean(),
});

export type BrandFormValues = z.infer<typeof brandFormSchema>;

export const attributeFormSchema = z
  .object({
    category_id: z
      .string()
      .trim()
      .refine(
        (value) => /^\d+$/.test(value) && Number.parseInt(value, 10) >= 1,
        { message: "Select a category." },
      ),
    key: z
      .string()
      .trim()
      .max(80, "Key must be 80 characters or fewer.")
      .refine(
        (value) => value === "" || /^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(value),
        {
          message:
            "Key may only contain lowercase letters, numbers, and underscores.",
        },
      ),
    label: z
      .string()
      .trim()
      .min(1, "Label is required.")
      .max(120, "Label must be 120 characters or fewer."),
    type: z.enum(["text", "number", "boolean", "select"]),
    unit: z.string().trim().max(40, "Unit must be 40 characters or fewer."),
    options: z.string().trim(),
    is_filterable: z.boolean(),
    sort_order: nonNegativeIntString,
  })
  .superRefine((data, ctx) => {
    if (data.type !== "select") {
      return;
    }

    const parsed = parseAttributeOptions(data.options);
    if (parsed.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message: "Provide at least one comma-separated option for select type.",
      });
      return;
    }

    const unique = new Set(parsed);
    if (unique.size !== parsed.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["options"],
        message: "Select options must be unique.",
      });
    }
  });

export type AttributeFormValues = z.infer<typeof attributeFormSchema>;
