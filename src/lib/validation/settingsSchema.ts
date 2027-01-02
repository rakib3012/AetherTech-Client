import { z } from "zod";

const BASIC_EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NON_NEGATIVE_DECIMAL_RE = /^\d{1,10}(\.\d{1,2})?$/;
const META_PIXEL_ID_RE = /^\d{5,30}$/;
const GA4_MEASUREMENT_ID_RE = /^G-[A-Z0-9]{4,20}$/;
const UNSAFE_HTML_CHARS_RE = /[<>"']/;

const optionalNonNegativeDecimal = z
  .string()
  .trim()
  .refine((value) => value === "" || NON_NEGATIVE_DECIMAL_RE.test(value), {
    message: "Enter a non-negative amount with up to 2 decimal places.",
  });

const requiredNonNegativeDecimal = z
  .string()
  .trim()
  .refine((value) => NON_NEGATIVE_DECIMAL_RE.test(value), {
    message: "Enter a non-negative amount with up to 2 decimal places.",
  });

export const adminSettingsFormSchema = z.object({
  announcement_bar_enabled: z.boolean(),
  announcement_bar_text: z
    .string()
    .trim()
    .max(300, "Announcement text must be 300 characters or fewer."),
  contact_phone: z
    .string()
    .trim()
    .max(40, "Contact phone must be 40 characters or fewer."),
  contact_whatsapp: z
    .string()
    .trim()
    .max(40, "WhatsApp number must be 40 characters or fewer."),
  contact_email: z
    .string()
    .trim()
    .max(160, "Contact email must be 160 characters or fewer.")
    .refine((value) => value === "" || BASIC_EMAIL_RE.test(value), {
      message: "Enter a valid email address or leave blank.",
    }),
  whatsapp_order_template: z
    .string()
    .trim()
    .max(1000, "Order template must be 1000 characters or fewer."),
  whatsapp_support_template: z
    .string()
    .trim()
    .max(1000, "Support template must be 1000 characters or fewer."),
  delivery_rate_dhaka: optionalNonNegativeDecimal,
  delivery_rate_outside_dhaka: optionalNonNegativeDecimal,
  free_delivery_threshold: requiredNonNegativeDecimal,
  soft_lock_reserve_window_minutes: z
    .number({ message: "Enter a whole number between 1 and 1440." })
    .int("Must be a whole number.")
    .min(1, "Must be at least 1 minute.")
    .max(1440, "Must be 1440 minutes or fewer."),
  soft_lock_low_stock_threshold: z
    .number({ message: "Enter a whole number between 0 and 1000." })
    .int("Must be a whole number.")
    .min(0, "Must be 0 or greater.")
    .max(1000, "Must be 1000 or fewer."),
  duplicate_order_window_hours: z
    .number({ message: "Enter a whole number between 1 and 720." })
    .int("Must be a whole number.")
    .min(1, "Must be at least 1 hour.")
    .max(720, "Must be 720 hours or fewer."),
  auto_confirm_low_risk: z.boolean(),
  incomplete_order_throttle_seconds: z
    .number({ message: "Enter a whole number between 3 and 120." })
    .int("Must be a whole number.")
    .min(3, "Must be at least 3 seconds.")
    .max(120, "Must be 120 seconds or fewer."),
  incomplete_order_retention_days: z
    .number({ message: "Enter a whole number between 1 and 365." })
    .int("Must be a whole number.")
    .min(1, "Must be at least 1 day.")
    .max(365, "Must be 365 days or fewer."),
  meta_pixel_id: z
    .string()
    .trim()
    .refine((value) => value === "" || META_PIXEL_ID_RE.test(value), {
      message: "Meta Pixel ID must be 5 to 30 digits or left blank.",
    }),
  meta_capi_enabled: z.boolean(),
  meta_test_event_code: z
    .string()
    .trim()
    .max(64, "Meta test event code must be 64 characters or fewer."),
  ga4_measurement_id: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || GA4_MEASUREMENT_ID_RE.test(value.toUpperCase()),
      {
        message: "GA4 Measurement ID must match G-XXXXXXXXXX or be left blank.",
      },
    ),
  google_site_verification: z
    .string()
    .trim()
    .max(128, "Google verification token must be 128 characters or fewer.")
    .refine((value) => !UNSAFE_HTML_CHARS_RE.test(value), {
      message: "Google verification token cannot contain <, >, \", or '.",
    }),
  backup_daily_retention: z
    .number({ message: "Enter a whole number between 1 and 365." })
    .int("Must be a whole number.")
    .min(1, "Must be at least 1 daily backup.")
    .max(365, "Must be 365 daily backups or fewer."),
  backup_weekly_retention: z
    .number({ message: "Enter a whole number between 1 and 104." })
    .int("Must be a whole number.")
    .min(1, "Must be at least 1 weekly backup.")
    .max(104, "Must be 104 weekly backups or fewer."),
});

export type AdminSettingsFormValues = z.infer<typeof adminSettingsFormSchema>;
