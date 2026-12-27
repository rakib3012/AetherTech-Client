import { z } from "zod";

const nonNegativeDecimalString = z
  .string()
  .trim()
  .refine(
    (value) => value !== "" && /^\d+(\.\d{1,2})?$/.test(value),
    { message: "Enter a valid non-negative amount (up to 2 decimal places)." },
  );

const optionalNonNegativeDecimalString = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value),
    { message: "Enter a valid non-negative amount (up to 2 decimal places)." },
  );

const optionalNonNegativeIntString = z
  .string()
  .trim()
  .refine(
    (value) => value === "" || /^\d+$/.test(value),
    { message: "Enter a whole number of 0 or greater." },
  );

const nonNegativeIntString = z
  .string()
  .trim()
  .refine(
    (value) => /^\d+$/.test(value),
    { message: "Enter a whole number of 0 or greater." },
  );

export const adminProductFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters.")
      .max(200, "Product name must be 200 characters or fewer."),
    slug: z
      .string()
      .trim()
      .max(220, "Slug must be 220 characters or fewer."),
    category_id: z
      .string()
      .trim()
      .refine((v) => /^\d+$/.test(v) && Number.parseInt(v, 10) >= 1, {
        message: "Select a category.",
      }),
    brand_id: z
      .string()
      .trim()
      .refine((v) => v === "" || (/^\d+$/.test(v) && Number.parseInt(v, 10) >= 1), {
        message: "Select a valid brand.",
      }),
    product_type: z.enum(["single", "variable"]),
    price: nonNegativeDecimalString,
    offer_price: optionalNonNegativeDecimalString,
    warranty_type: z.string().trim().max(40, "Warranty type must be 40 characters or fewer."),
    warranty_months: optionalNonNegativeIntString,
    delivery_charge: optionalNonNegativeDecimalString,
    always_charge_delivery: z.boolean(),
    free_delivery: z.boolean(),
    always_reserve: z.boolean(),
    best_selling_pin: z.boolean(),
    short_description: z.string(),
    description: z.string(),
    seo_title: z.string().trim().max(160, "SEO title must be 160 characters or fewer."),
    seo_description: z
      .string()
      .trim()
      .max(320, "SEO description must be 320 characters or fewer."),
    is_active: z.boolean(),
    initial_sku: z.string().trim().max(80, "SKU must be 80 characters or fewer."),
    initial_stock: optionalNonNegativeIntString,
    initial_track_stock: z.boolean(),
    initial_low_stock_alert: optionalNonNegativeIntString,
    initial_unit_cost: optionalNonNegativeDecimalString,
  })
  .superRefine((data, ctx) => {
    if (data.offer_price !== "" && Number(data.offer_price) >= Number(data.price)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["offer_price"],
        message: "Offer price must be strictly less than base price.",
      });
    }
    if (data.always_charge_delivery && data.free_delivery) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["free_delivery"],
        message: "Always charge delivery and free delivery cannot both be enabled.",
      });
    }
  });

export type AdminProductFormValues = z.infer<typeof adminProductFormSchema>;

export const adminVariantCreateFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, "SKU is required.")
    .max(80, "SKU must be 80 characters or fewer."),
  price: nonNegativeDecimalString,
  stock: nonNegativeIntString,
  track_stock: z.boolean(),
  low_stock_alert: nonNegativeIntString,
  unit_cost: optionalNonNegativeDecimalString,
  is_active: z.boolean(),
});

export type AdminVariantCreateFormValues = z.infer<typeof adminVariantCreateFormSchema>;

export const adminVariantEditFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, "SKU is required.")
    .max(80, "SKU must be 80 characters or fewer."),
  price: nonNegativeDecimalString,
  track_stock: z.boolean(),
  low_stock_alert: nonNegativeIntString,
  unit_cost: optionalNonNegativeDecimalString,
  is_active: z.boolean(),
});

export type AdminVariantEditFormValues = z.infer<typeof adminVariantEditFormSchema>;

export interface OptionPair {
  key: string;
  value: string;
}

export function parseOptionPairs(
  pairs: OptionPair[],
): { ok: true; options: Record<string, string> } | { ok: false; error: string } {
  const options: Record<string, string> = {};
  for (const pair of pairs) {
    const key = pair.key.trim();
    const value = pair.value.trim();
    if (!key && !value) continue;
    if (!key || !value) {
      return {
        ok: false,
        error: "Each variant option row must have both a key and a value.",
      };
    }
    options[key] = value;
  }
  return { ok: true, options };
}

export function parseOptionString(
  raw: string,
): { ok: true; options: Record<string, string> } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: true, options: {} };
  }

  const options: Record<string, string> = {};
  const parts = trimmed.split(",");
  for (const part of parts) {
    const entry = part.trim();
    if (!entry) continue;
    const eqIndex = entry.indexOf("=");
    if (eqIndex <= 0) {
      return {
        ok: false,
        error: 'Use "key=value" pairs separated by commas (e.g. ram=12GB, color=Black).',
      };
    }
    const key = entry.slice(0, eqIndex).trim();
    const value = entry.slice(eqIndex + 1).trim();
    if (!key || !value) {
      return {
        ok: false,
        error: 'Each option must have both a key and value (e.g. ram=12GB, color=Black).',
      };
    }
    options[key] = value;
  }

  return { ok: true, options };
}
