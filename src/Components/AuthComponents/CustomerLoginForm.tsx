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
import { useCustomerLogin } from "@/lib/hooks/api/auth/login";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import { en } from "@/lib/i18n/en";
import {
  customerLoginSchema,
  getSafeCustomerRedirect,
  type CustomerLoginFormValues,
} from "@/lib/validation/authSchemas";

interface CustomerLoginFormProps {
  nextPath?: string;
}

export function CustomerLoginForm({ nextPath }: CustomerLoginFormProps) {
  const router = useRouter();
  const isHydrated = useIsHydrated();
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync: loginCustomer, isPending } = useCustomerLogin();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerLoginFormValues>({
    resolver: zodResolver(customerLoginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  const onSubmit = async (values: CustomerLoginFormValues) => {
    setFormError(null);
    try {
      await loginCustomer({
        identifier: values.identifier.trim(),
        password: values.password,
      });
      toast.success(en.customerAuth.loginSuccess);
      router.replace(getSafeCustomerRedirect(nextPath));
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.identifier) {
          setError("identifier", { message: error.fieldErrors.identifier });
        }
        if (error.fieldErrors.password) {
          setError("password", { message: error.fieldErrors.password });
        }
        setFormError(error.detail || en.errors.unexpected);
        return;
      }
      setFormError(en.errors.unexpected);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
        >
          <HugeiconsIcon icon={AlertCircleIcon} size={18} className="mt-0.5 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="customer-identifier">{en.customerAuth.identifierLabel}</Label>
        <Input
          id="customer-identifier"
          type="text"
          autoComplete="username"
          placeholder={en.customerAuth.identifierPlaceholder}
          aria-invalid={Boolean(errors.identifier)}
          disabled={isPending}
          {...register("identifier")}
        />
        {errors.identifier?.message ? (
          <p className="text-sm text-destructive">{errors.identifier.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="customer-password">{en.customerAuth.passwordLabel}</Label>
        <Input
          id="customer-password"
          type="password"
          autoComplete="current-password"
          placeholder={en.customerAuth.passwordPlaceholder}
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
        {isPending ? en.customerAuth.loggingInButton : en.customerAuth.loginButton}
      </Button>
    </form>
  );
}
