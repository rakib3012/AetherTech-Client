import { z } from "zod";

const BD_PHONE_PATTERN = /^01[3-9]\d{8}$/;

export function sanitizeBdPhoneInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 11);
}

export function getBdPhoneValidationError(raw: string): string | null {
  const value = raw.trim();
  if (value.length === 0) {
    return "Phone number is required (11 digits, e.g. 017XXXXXXXX).";
  }
  if (/\D/.test(value)) {
    return "Use digits only for a Bangladesh mobile number (01XXXXXXXXX).";
  }
  if (value.length !== 11) {
    return "Phone number must be 11 digits.";
  }
  if (!BD_PHONE_PATTERN.test(value)) {
    return "Enter a valid 11-digit Bangladesh mobile number starting with 013–019.";
  }
  return null;
}

export function normalizeBdPhoneInput(raw: string): string {
  const compact = raw.trim().replace(/[\s\-()]+/g, "");
  if (compact.startsWith("+88")) {
    return compact.slice(3);
  }
  if (compact.startsWith("88") && compact.length === 13) {
    return compact.slice(2);
  }
  return compact;
}

export function isValidBdPhone(raw: string): boolean {
  return BD_PHONE_PATTERN.test(normalizeBdPhoneInput(raw));
}

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;

export const customerLoginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your phone number or email address."),
  password: z.string().min(1, "Password is required."),
});

export type CustomerLoginFormValues = z.infer<typeof customerLoginSchema>;

export const customerRegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(120),
  phone: z
    .string()
    .trim()
    .refine(isValidBdPhone, {
      message: "Enter a valid 11-digit Bangladesh phone number (01XXXXXXXXX).",
    }),
  email: z
    .string()
    .trim()
    .refine((value) => value === "" || z.string().email().safeParse(value).success, {
      message: "Enter a valid email address.",
    }),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72),
});

export type CustomerRegisterFormValues = z.infer<typeof customerRegisterSchema>;

function isSafeRelativePath(target?: string): target is string {
  if (!target || !target.startsWith("/") || target.startsWith("//") || target.includes("\\")) {
    return false;
  }
  try {
    const parsed = new URL(target, "http://localhost");
    return parsed.origin === "http://localhost";
  } catch {
    return false;
  }
}

export function getSafeCustomerRedirect(nextPath?: string): string {
  if (
    !isSafeRelativePath(nextPath) ||
    nextPath === "/admin" ||
    nextPath.startsWith("/admin/") ||
    nextPath.startsWith("/admin?") ||
    nextPath === "/login" ||
    nextPath === "/register"
  ) {
    return "/";
  }
  return nextPath;
}

export function getSafeAdminRedirect(nextPath?: string): string {
  if (!isSafeRelativePath(nextPath)) {
    return "/admin";
  }
  const hasAdminBoundary =
    nextPath === "/admin" ||
    nextPath.startsWith("/admin/") ||
    nextPath.startsWith("/admin?");
  const isAdminLogin =
    nextPath === "/admin/login" || nextPath.startsWith("/admin/login?");

  if (!hasAdminBoundary || isAdminLogin) {
    return "/admin";
  }
  return nextPath;
}
