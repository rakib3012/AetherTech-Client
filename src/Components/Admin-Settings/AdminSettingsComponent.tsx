"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { useGetAdminSettings } from "@/lib/hooks/api/settings/getAdminSettings";
import { useUpdateAdminSettings } from "@/lib/hooks/api/settings/updateAdminSettings";
import { en } from "@/lib/i18n/en";
import type {
  AdminSettings,
  AdminSettingsUpdatePayload,
} from "@/lib/types/settingsTypes";
import {
  adminSettingsFormSchema,
  type AdminSettingsFormValues,
} from "@/lib/validation/settingsSchema";

const TEXTAREA_CLASSES =
  "flex min-h-24 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

function toFormValues(settings: AdminSettings): AdminSettingsFormValues {
  return {
    announcement_bar_enabled: settings.announcement_bar_enabled,
    announcement_bar_text: settings.announcement_bar_text,
    contact_phone: settings.contact_phone,
    contact_whatsapp: settings.contact_whatsapp,
    contact_email: settings.contact_email,
    whatsapp_order_template: settings.whatsapp_order_template,
    whatsapp_support_template: settings.whatsapp_support_template,
    delivery_rate_dhaka: settings.delivery_rate_dhaka ?? "",
    delivery_rate_outside_dhaka: settings.delivery_rate_outside_dhaka ?? "",
    free_delivery_threshold: settings.free_delivery_threshold,
    soft_lock_reserve_window_minutes: settings.soft_lock_reserve_window_minutes,
    soft_lock_low_stock_threshold: settings.soft_lock_low_stock_threshold,
    duplicate_order_window_hours: settings.duplicate_order_window_hours,
  };
}

function AdminSettingsForm({
  initialSettings,
}: {
  initialSettings: AdminSettings;
}) {
  const updateSettings = useUpdateAdminSettings();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdminSettingsFormValues>({
    resolver: zodResolver(adminSettingsFormSchema),
    defaultValues: toFormValues(initialSettings),
  });

  const onSubmit = async (values: AdminSettingsFormValues) => {
    const payload: AdminSettingsUpdatePayload = {
      announcement_bar_enabled: values.announcement_bar_enabled,
      announcement_bar_text: values.announcement_bar_text.trim(),
      contact_phone: values.contact_phone.trim(),
      contact_whatsapp: values.contact_whatsapp.trim(),
      contact_email: values.contact_email.trim(),
      whatsapp_order_template: values.whatsapp_order_template.trim(),
      whatsapp_support_template: values.whatsapp_support_template.trim(),
      free_delivery_threshold: values.free_delivery_threshold.trim(),
      soft_lock_reserve_window_minutes: values.soft_lock_reserve_window_minutes,
      soft_lock_low_stock_threshold: values.soft_lock_low_stock_threshold,
      duplicate_order_window_hours: values.duplicate_order_window_hours,
    };

    if (values.delivery_rate_dhaka.trim() !== "") {
      payload.delivery_rate_dhaka = values.delivery_rate_dhaka.trim();
    }
    if (values.delivery_rate_outside_dhaka.trim() !== "") {
      payload.delivery_rate_outside_dhaka =
        values.delivery_rate_outside_dhaka.trim();
    }

    try {
      await updateSettings.mutateAsync(payload);
      toast.success(en.adminSettings.saveSuccess);
    } catch (error) {
      if (error instanceof ApiError) {
        const knownFields = new Set<keyof AdminSettingsFormValues>([
          "announcement_bar_enabled",
          "announcement_bar_text",
          "contact_phone",
          "contact_whatsapp",
          "contact_email",
          "whatsapp_order_template",
          "whatsapp_support_template",
          "delivery_rate_dhaka",
          "delivery_rate_outside_dhaka",
          "free_delivery_threshold",
          "soft_lock_reserve_window_minutes",
          "soft_lock_low_stock_threshold",
          "duplicate_order_window_hours",
        ]);
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (knownFields.has(field as keyof AdminSettingsFormValues)) {
            setError(field as keyof AdminSettingsFormValues, {
              type: "server",
              message,
            });
          }
        }
        toast.error(error.detail || en.adminSettings.saveError);
      } else {
        toast.error(en.adminSettings.saveError);
      }
    }
  };

  const saving = updateSettings.isPending;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{en.adminSettings.sections.announcementTitle}</h2>
          </CardTitle>
          <CardDescription>
            {en.adminSettings.sections.announcementDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2.5">
            <input
              id="announcement_bar_enabled"
              type="checkbox"
              className="h-4 w-4 rounded border-input accent-primary"
              {...register("announcement_bar_enabled")}
            />
            <Label htmlFor="announcement_bar_enabled">
              {en.adminSettings.fields.announcementEnabled}
            </Label>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="announcement_bar_text">
              {en.adminSettings.fields.announcementText}
            </Label>
            <Input
              id="announcement_bar_text"
              placeholder={en.adminSettings.fields.announcementTextPlaceholder}
              aria-invalid={Boolean(errors.announcement_bar_text)}
              {...register("announcement_bar_text")}
            />
            {errors.announcement_bar_text ? (
              <p className="text-xs text-destructive">
                {errors.announcement_bar_text.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{en.adminSettings.sections.contactTitle}</h2>
          </CardTitle>
          <CardDescription>
            {en.adminSettings.sections.contactDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="contact_phone">
                {en.adminSettings.fields.contactPhone}
              </Label>
              <Input
                id="contact_phone"
                placeholder={en.adminSettings.fields.contactPhonePlaceholder}
                aria-invalid={Boolean(errors.contact_phone)}
                {...register("contact_phone")}
              />
              {errors.contact_phone ? (
                <p className="text-xs text-destructive">
                  {errors.contact_phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact_whatsapp">
                {en.adminSettings.fields.contactWhatsapp}
              </Label>
              <Input
                id="contact_whatsapp"
                placeholder={en.adminSettings.fields.contactWhatsappPlaceholder}
                aria-invalid={Boolean(errors.contact_whatsapp)}
                {...register("contact_whatsapp")}
              />
              {errors.contact_whatsapp ? (
                <p className="text-xs text-destructive">
                  {errors.contact_whatsapp.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="contact_email">
                {en.adminSettings.fields.contactEmail}
              </Label>
              <Input
                id="contact_email"
                type="email"
                placeholder={en.adminSettings.fields.contactEmailPlaceholder}
                aria-invalid={Boolean(errors.contact_email)}
                {...register("contact_email")}
              />
              {errors.contact_email ? (
                <p className="text-xs text-destructive">
                  {errors.contact_email.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="whatsapp_order_template">
                {en.adminSettings.fields.whatsappOrderTemplate}
              </Label>
              <textarea
                id="whatsapp_order_template"
                className={TEXTAREA_CLASSES}
                placeholder={
                  en.adminSettings.fields.whatsappOrderTemplatePlaceholder
                }
                aria-invalid={Boolean(errors.whatsapp_order_template)}
                {...register("whatsapp_order_template")}
              />
              {errors.whatsapp_order_template ? (
                <p className="text-xs text-destructive">
                  {errors.whatsapp_order_template.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="whatsapp_support_template">
                {en.adminSettings.fields.whatsappSupportTemplate}
              </Label>
              <textarea
                id="whatsapp_support_template"
                className={TEXTAREA_CLASSES}
                placeholder={
                  en.adminSettings.fields.whatsappSupportTemplatePlaceholder
                }
                aria-invalid={Boolean(errors.whatsapp_support_template)}
                {...register("whatsapp_support_template")}
              />
              {errors.whatsapp_support_template ? (
                <p className="text-xs text-destructive">
                  {errors.whatsapp_support_template.message}
                </p>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{en.adminSettings.sections.deliveryTitle}</h2>
          </CardTitle>
          <CardDescription>
            {en.adminSettings.sections.deliveryDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="delivery_rate_dhaka">
              {en.adminSettings.fields.deliveryRateDhaka}
            </Label>
            <Input
              id="delivery_rate_dhaka"
              inputMode="decimal"
              placeholder={en.adminSettings.fields.deliveryRateDhakaPlaceholder}
              aria-invalid={Boolean(errors.delivery_rate_dhaka)}
              {...register("delivery_rate_dhaka")}
            />
            {errors.delivery_rate_dhaka ? (
              <p className="text-xs text-destructive">
                {errors.delivery_rate_dhaka.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="delivery_rate_outside_dhaka">
              {en.adminSettings.fields.deliveryRateOutsideDhaka}
            </Label>
            <Input
              id="delivery_rate_outside_dhaka"
              inputMode="decimal"
              placeholder={
                en.adminSettings.fields.deliveryRateOutsideDhakaPlaceholder
              }
              aria-invalid={Boolean(errors.delivery_rate_outside_dhaka)}
              {...register("delivery_rate_outside_dhaka")}
            />
            {errors.delivery_rate_outside_dhaka ? (
              <p className="text-xs text-destructive">
                {errors.delivery_rate_outside_dhaka.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="free_delivery_threshold">
              {en.adminSettings.fields.freeDeliveryThreshold}
            </Label>
            <Input
              id="free_delivery_threshold"
              inputMode="decimal"
              placeholder={
                en.adminSettings.fields.freeDeliveryThresholdPlaceholder
              }
              aria-invalid={Boolean(errors.free_delivery_threshold)}
              {...register("free_delivery_threshold")}
            />
            <p className="text-xs text-muted-foreground">
              {en.adminSettings.fields.freeDeliveryHint}
            </p>
            {errors.free_delivery_threshold ? (
              <p className="text-xs text-destructive">
                {errors.free_delivery_threshold.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>{en.adminSettings.sections.operationsTitle}</h2>
          </CardTitle>
          <CardDescription>
            {en.adminSettings.sections.operationsDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="soft_lock_reserve_window_minutes">
              {en.adminSettings.fields.softLockReserveWindow}
            </Label>
            <Input
              id="soft_lock_reserve_window_minutes"
              type="number"
              min={1}
              max={1440}
              aria-invalid={Boolean(errors.soft_lock_reserve_window_minutes)}
              {...register("soft_lock_reserve_window_minutes", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              {en.adminSettings.fields.softLockReserveWindowHint}
            </p>
            {errors.soft_lock_reserve_window_minutes ? (
              <p className="text-xs text-destructive">
                {errors.soft_lock_reserve_window_minutes.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="soft_lock_low_stock_threshold">
              {en.adminSettings.fields.softLockLowStockThreshold}
            </Label>
            <Input
              id="soft_lock_low_stock_threshold"
              type="number"
              min={0}
              max={1000}
              aria-invalid={Boolean(errors.soft_lock_low_stock_threshold)}
              {...register("soft_lock_low_stock_threshold", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              {en.adminSettings.fields.softLockLowStockThresholdHint}
            </p>
            {errors.soft_lock_low_stock_threshold ? (
              <p className="text-xs text-destructive">
                {errors.soft_lock_low_stock_threshold.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="duplicate_order_window_hours">
              {en.adminSettings.fields.duplicateOrderWindow}
            </Label>
            <Input
              id="duplicate_order_window_hours"
              type="number"
              min={1}
              max={720}
              aria-invalid={Boolean(errors.duplicate_order_window_hours)}
              {...register("duplicate_order_window_hours", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              {en.adminSettings.fields.duplicateOrderWindowHint}
            </p>
            {errors.duplicate_order_window_hours ? (
              <p className="text-xs text-destructive">
                {errors.duplicate_order_window_hours.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving
            ? en.adminSettings.savingButton
            : en.adminSettings.saveButton}
        </Button>
      </div>
    </form>
  );
}

export function AdminSettingsComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("settings:manage");
  const settingsQuery = useGetAdminSettings({ enabled: canManage });

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>{en.adminAuth.forbiddenTitle}</h1>
          </CardTitle>
          <CardDescription>{en.adminAuth.forbiddenDescription}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          {en.adminSettings.title}
        </h1>
        <p className="text-sm text-muted-foreground">
          {en.adminSettings.subtitle}
        </p>
      </div>

      {settingsQuery.isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
      ) : settingsQuery.isError || !settingsQuery.data ? (
        <Card role="alert">
          <CardHeader>
            <CardTitle>{en.common.somethingWentWrong}</CardTitle>
            <CardDescription>{en.adminSettings.loadError}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              onClick={() => {
                void settingsQuery.refetch();
              }}
            >
              {en.common.retry}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <AdminSettingsForm
          key={JSON.stringify(settingsQuery.data)}
          initialSettings={settingsQuery.data}
        />
      )}
    </section>
  );
}
