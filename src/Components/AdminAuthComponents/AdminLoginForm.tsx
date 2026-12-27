"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useAdminLogin } from "@/lib/hooks/api/adminAuth/login";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import {
  adminLoginSchema,
  getSafeAdminRedirect,
  type AdminLoginFormValues,
} from "@/lib/validation/authSchemas";

interface AdminLoginFormProps {
  reason?: string;
  nextPath?: string;
}

export function AdminLoginForm({ reason, nextPath }: AdminLoginFormProps) {
  const router = useRouter();
  const isHydrated = useIsHydrated();
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync: loginAdmin, isPending } = useAdminLogin();

  console.log("isHydrated>>>>", isHydrated);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdminLoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: AdminLoginFormValues) => {
    setFormError(null);
    try {
      await loginAdmin({
        email: values.email.trim(),
        password: values.password,
      });
      toast.success("Welcome back to AetherTech Admin.");
      router.replace(getSafeAdminRedirect(nextPath));
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.email) {
          setError("email", { message: error.fieldErrors.email });
        }
        if (error.fieldErrors.password) {
          setError("password", { message: error.fieldErrors.password });
        }
        setFormError(
          error.detail || "An unexpected error occurred. Please try again.",
        );
        return;
      }
      setFormError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
      noValidate
    >
      {reason === "expired" && !formError ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm text-amber-800 dark:text-amber-300"
        >
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            className="mt-0.5 shrink-0"
          />
          <span>
            Your admin session expired or was signed out. Please sign in again.
          </span>
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          <HugeiconsIcon
            icon={AlertCircleIcon}
            size={18}
            className="mt-0.5 shrink-0"
          />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="admin-email">Work email</Label>
        <Input
          id="admin-email"
          type="email"
          autoComplete="email"
          placeholder="admin@aethertech.local"
          aria-invalid={Boolean(errors.email)}
          disabled={isPending}
          {...register("email")}
        />
        {errors.email?.message ? (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="admin-password">Password</Label>
        <Input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          aria-invalid={Boolean(errors.password)}
          disabled={isPending}
          {...register("password")}
        />
        {errors.password?.message ? (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        ) : null}
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={!isHydrated || isPending}
        className="mt-1 w-full"
      >
        {isPending ? "Signing in..." : "Sign in to admin"}
      </Button>
    </form>
  );
}
