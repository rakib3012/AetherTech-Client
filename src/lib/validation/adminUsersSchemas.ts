import { z } from "zod";

const passwordField = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

export const createAdminUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(255, "Email must be 255 characters or fewer."),
  password: passwordField,
  role: z.enum(["admin", "operator"]),
});

export type CreateAdminUserFormValues = z.infer<typeof createAdminUserSchema>;

export const editAdminUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(120, "Name must be 120 characters or fewer."),
  role: z.enum(["admin", "operator"]),
  is_active: z.boolean(),
});

export type EditAdminUserFormValues = z.infer<typeof editAdminUserSchema>;

export const resetOperatorPasswordSchema = z
  .object({
    new_password: passwordField,
    confirm_password: passwordField,
  })
  .superRefine((data, ctx) => {
    if (data.new_password !== data.confirm_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirm_password"],
        message: "Passwords do not match.",
      });
    }
  });

export type ResetOperatorPasswordFormValues = z.infer<
  typeof resetOperatorPasswordSchema
>;

export const changeOwnPasswordSchema = z
  .object({
    current_password: z
      .string()
      .min(1, "Current password is required.")
      .max(72, "Password must be 72 characters or fewer."),
    new_password: passwordField,
    confirm_password: passwordField,
  })
  .superRefine((data, ctx) => {
    if (data.new_password !== data.confirm_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirm_password"],
        message: "Passwords do not match.",
      });
    }
    if (data.current_password && data.new_password === data.current_password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["new_password"],
        message: "New password must be different from current password.",
      });
    }
  });

export type ChangeOwnPasswordFormValues = z.infer<
  typeof changeOwnPasswordSchema
>;
