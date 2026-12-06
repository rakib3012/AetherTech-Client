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
import { useCustomerRegister } from "@/lib/hooks/api/auth/register";
import { useIsHydrated } from "@/lib/hooks/useIsHydrated";
import { en } from "@/lib/i18n/en";
import {
  customerRegisterSchema,
  getSafeCustomerRedirect,
  normalizeBdPhoneInput,
  type CustomerRegisterFormValues,
} from "@/lib/validation/authSchemas";

interface CustomerRegisterFormProps {
  nextPath?: string;
}

export function CustomerRegisterForm({ nextPath }: CustomerRegisterFormProps) {
  const router = useRouter();
  const isHydrated = useIsHydrated();
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync: registerCustomer, isPending } = useCustomerRegister();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerRegisterFormValues>({
    resolver: zodResolver(customerRegisterSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: CustomerRegisterFormValues) => {
    setFormError(null);
    const trimmedEmail = values.email.trim();
    try {
      await registerCustomer({
        name: values.name.trim(),
        phone: normalizeBdPhoneInput(values.phone),
        email: trimmedEmail === "" ? null : trimmedEmail,
        password: values.password,
      });
      toast.success(en.customerAuth.registerSuccess);
      router.replace(getSafeCustomerRedirect(nextPath));
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.name) {
          setError("name", { message: error.fieldErrors.name });
        }
        if (error.fieldErrors.phone) {
          setError("phone", { message: error.fieldErrors.phone });
        }
        if (error.fieldErrors.email) {
          setError("email", { message: error.fieldErrors.email });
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
        <Label htmlFor="register-name">{en.customerAuth.nameLabel}</Label>
        <Input
          id="register-name"
          type="text"
          autoComplete="name"
          placeholder={en.customerAuth.namePlaceholder}
          aria-invalid={Boolean(errors.name)}
          disabled={isPending}
          {...register("name")}
        />
        {errors.name?.message ? (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="register-phone">{en.customerAuth.phoneLabel}</Label>
        <Input
          id="register-phone"
          type="tel"
          autoComplete="tel"
          placeholder={en.customerAuth.phonePlaceholder}
          aria-invalid={Boolean(errors.phone)}
          disabled={isPending}
          {...register("phone")}
        />
        <p className="text-xs text-muted-foreground">{en.customerAuth.phoneHint}</p>
        {errors.phone?.message ? (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="register-email">{en.customerAuth.emailLabel}</Label>
        <Input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder={en.customerAuth.emailPlaceholder}
          aria-invalid={Boolean(errors.email)}
          disabled={isPending}
          {...register("email")}
        />
        {errors.email?.message ? (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="register-password">{en.customerAuth.passwordLabel}</Label>
        <Input
          id="register-password"
          type="password"
          autoComplete="new-password"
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
        {isPending ? en.customerAuth.registeringButton : en.customerAuth.registerButton}
      </Button>
    </form>
  );
}
