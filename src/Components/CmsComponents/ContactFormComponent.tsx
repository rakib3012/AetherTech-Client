"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import { useSubmitContactMessage } from "@/lib/hooks/api/cms/submitContactMessage";
import { normalizeBdPhoneInput } from "@/lib/validation/authSchemas";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/lib/validation/cmsCouponSchemas";

export function ContactFormComponent() {
  const submitContact = useSubmitContactMessage();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      phone: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setFormError(null);
    setSuccessMessage(null);
    try {
      const response = await submitContact.mutateAsync({
        name: values.name.trim(),
        phone: normalizeBdPhoneInput(values.phone),
        message: values.message.trim(),
        website: values.website ?? "",
      });
      const message =
        response.message ||
        "Thank you for your message. We will get back to you shortly.";
      setSuccessMessage(message);
      toast.success(message);
      reset();
    } catch (error) {
      const message =
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not send your message. Please try again.";
      setFormError(message);
      toast.error(message);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Send us a message</h2>
        </CardTitle>
        <CardDescription>
          Have a question about a product, order, or warranty? Send us a message
          and our team will get back to you.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {successMessage ? (
            <div
              role="status"
              className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-emerald-700 dark:text-emerald-400"
            >
              {successMessage}
            </div>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
            >
              {formError}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="contact-name">Full name</Label>
            <Input
              id="contact-name"
              type="text"
              autoComplete="name"
              placeholder="Rakib Hasan"
              aria-invalid={Boolean(errors.name)}
              disabled={submitContact.isPending}
              {...register("name")}
            />
            {errors.name?.message ? (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-phone">Phone number</Label>
            <Input
              id="contact-phone"
              type="tel"
              autoComplete="tel"
              placeholder="01712345678"
              aria-invalid={Boolean(errors.phone)}
              disabled={submitContact.isPending}
              {...register("phone")}
            />
            <p className="text-xs text-muted-foreground">
              11-digit Bangladesh mobile number (e.g. 017XXXXXXXX).
            </p>
            {errors.phone?.message ? (
              <p className="text-xs text-destructive">{errors.phone.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-message">Message</Label>
            <textarea
              id="contact-message"
              rows={5}
              placeholder="How can we help you?"
              aria-invalid={Boolean(errors.message)}
              disabled={submitContact.isPending}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              {...register("message")}
            />
            {errors.message?.message ? (
              <p className="text-xs text-destructive">{errors.message.message}</p>
            ) : null}
          </div>

          {/* Honeypot field to catch automated spam without affecting real users */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              {...register("website")}
            />
          </div>

          <Button
            type="submit"
            disabled={submitContact.isPending}
            className="min-h-11 w-full sm:w-auto"
          >
            {submitContact.isPending ? "Sending..." : "Send message"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
