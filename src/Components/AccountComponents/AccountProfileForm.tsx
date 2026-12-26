"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useUpdateCustomerProfile } from "@/lib/hooks/api/account/updateProfile";
import { en } from "@/lib/i18n/en";
import type { CustomerUser } from "@/lib/types/authTypes";
import {
  customerProfileUpdateSchema,
  type CustomerProfileUpdateFormValues,
} from "@/lib/validation/accountSchemas";

interface AccountProfileFormProps {
  customer: CustomerUser;
}

export function AccountProfileForm({ customer }: AccountProfileFormProps) {
  const [formError, setFormError] = useState<string | null>(null);
  const { mutateAsync: updateProfile, isPending } = useUpdateCustomerProfile();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isDirty },
  } = useForm<CustomerProfileUpdateFormValues>({
    resolver: zodResolver(customerProfileUpdateSchema),
    defaultValues: {
      name: customer.name,
      email: customer.email ?? "",
    },
  });

  const onSubmit = async (values: CustomerProfileUpdateFormValues) => {
    setFormError(null);
    const trimmedEmail = values.email.trim();
    try {
      const updated = await updateProfile({
        name: values.name.trim(),
        email: trimmedEmail === "" ? null : trimmedEmail,
      });
      reset({
        name: updated.name,
        email: updated.email ?? "",
      });
      toast.success(en.account.profile.saveSuccess);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.fieldErrors.name) {
          setError("name", { message: error.fieldErrors.name });
        }
        if (error.fieldErrors.email) {
          setError("email", { message: error.fieldErrors.email });
        }
        const message = error.detail || en.account.profile.saveError;
        setFormError(message);
        toast.error(message);
        return;
      }
      setFormError(en.account.profile.saveError);
      toast.error(en.account.profile.saveError);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{en.account.profile.heading}</CardTitle>
        <CardDescription>{en.account.profile.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <Label htmlFor="account-profile-name">
              {en.account.profile.nameLabel}
            </Label>
            <Input
              id="account-profile-name"
              type="text"
              autoComplete="name"
              placeholder={en.account.profile.namePlaceholder}
              aria-invalid={Boolean(errors.name)}
              disabled={isPending}
              {...register("name")}
            />
            {errors.name?.message ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="account-profile-phone">
              {en.account.profile.phoneLabel}
            </Label>
            <Input
              id="account-profile-phone"
              type="tel"
              value={customer.phone}
              readOnly
              disabled
              aria-describedby="account-profile-phone-hint"
            />
            <p
              id="account-profile-phone-hint"
              className="text-xs text-muted-foreground"
            >
              {en.account.profile.phoneReadOnlyHint}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="account-profile-email">
              {en.account.profile.emailLabel}
            </Label>
            <Input
              id="account-profile-email"
              type="email"
              autoComplete="email"
              placeholder={en.account.profile.emailPlaceholder}
              aria-invalid={Boolean(errors.email)}
              disabled={isPending}
              {...register("email")}
            />
            {errors.email?.message ? (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={isPending || !isDirty}
            className="mt-1 w-full sm:w-fit"
          >
            {isPending
              ? en.account.profile.savingButton
              : en.account.profile.saveButton}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
