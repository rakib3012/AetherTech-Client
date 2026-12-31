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
    auto_confirm_low_risk: settings.auto_confirm_low_risk,
    incomplete_order_throttle_seconds:
      settings.incomplete_order_throttle_seconds,
    incomplete_order_retention_days: settings.incomplete_order_retention_days,
    meta_pixel_id: settings.meta_pixel_id,
    meta_capi_enabled: settings.meta_capi_enabled,
    meta_test_event_code: settings.meta_test_event_code,
    ga4_measurement_id: settings.ga4_measurement_id,
    google_site_verification: settings.google_site_verification,
  };
}

function getFeedBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (typeof window !== "undefined") {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "";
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
      auto_confirm_low_risk: values.auto_confirm_low_risk,
      incomplete_order_throttle_seconds:
        values.incomplete_order_throttle_seconds,
      incomplete_order_retention_days: values.incomplete_order_retention_days,
      meta_pixel_id: values.meta_pixel_id.trim(),
      meta_capi_enabled: values.meta_capi_enabled,
      meta_test_event_code: values.meta_test_event_code.trim(),
      ga4_measurement_id: values.ga4_measurement_id.trim().toUpperCase(),
      google_site_verification: values.google_site_verification.trim(),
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
      toast.success("Shop settings updated.");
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
          "auto_confirm_low_risk",
          "incomplete_order_throttle_seconds",
          "incomplete_order_retention_days",
          "meta_pixel_id",
          "meta_capi_enabled",
          "meta_test_event_code",
          "ga4_measurement_id",
          "google_site_verification",
        ]);
        for (const [field, message] of Object.entries(error.fieldErrors)) {
          if (knownFields.has(field as keyof AdminSettingsFormValues)) {
            setError(field as keyof AdminSettingsFormValues, {
              type: "server",
              message,
            });
          }
        }
        toast.error(error.detail || "Could not save shop settings. Please try again.");
      } else {
        toast.error("Could not save shop settings. Please try again.");
      }
    }
  };

  const saving = updateSettings.isPending;
  const feedBaseUrl = getFeedBaseUrl();
  const googleMerchantFeedUrl = `${feedBaseUrl}/feeds/google-merchant.xml`;
  const facebookCatalogFeedUrl = `${feedBaseUrl}/feeds/facebook-catalog.csv`;

  const copyFeedUrl = async (label: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`${label} URL copied.`);
    } catch {
      toast.error("Could not copy URL. Please copy it manually.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>Announcement Bar</h2>
          </CardTitle>
          <CardDescription>
            Show a promotional banner at the top of the storefront.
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
              Enable storefront announcement bar
            </Label>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="announcement_bar_text">
              Announcement text
            </Label>
            <Input
              id="announcement_bar_text"
              placeholder="Free delivery on orders over ৳5,000!"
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
            <h2>Contact & WhatsApp Templates</h2>
          </CardTitle>
          <CardDescription>
            Public contact details and default WhatsApp message templates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="contact_phone">
                Contact phone
              </Label>
              <Input
                id="contact_phone"
                placeholder="01712345678"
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
                Contact WhatsApp number
              </Label>
              <Input
                id="contact_whatsapp"
                placeholder="8801712345678"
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
                Contact email
              </Label>
              <Input
                id="contact_email"
                type="email"
                placeholder="support@aethertech.com.bd"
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
                WhatsApp order template
              </Label>
              <textarea
                id="whatsapp_order_template"
                className={TEXTAREA_CLASSES}
                placeholder="Hello, I would like to confirm my order."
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
                WhatsApp support template
              </Label>
              <textarea
                id="whatsapp_support_template"
                className={TEXTAREA_CLASSES}
                placeholder="Hello AetherTech support, I need help with a product."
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
            <h2>Delivery & Discounts</h2>
          </CardTitle>
          <CardDescription>
            Zone delivery charges (BDT) and free-delivery order threshold.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="delivery_rate_dhaka">
              Dhaka delivery rate (BDT)
            </Label>
            <Input
              id="delivery_rate_dhaka"
              inputMode="decimal"
              placeholder="70.00"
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
              Outside Dhaka delivery rate (BDT)
            </Label>
            <Input
              id="delivery_rate_outside_dhaka"
              inputMode="decimal"
              placeholder="130.00"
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
              Free delivery threshold (BDT)
            </Label>
            <Input
              id="free_delivery_threshold"
              inputMode="decimal"
              placeholder="5000.00"
              aria-invalid={Boolean(errors.free_delivery_threshold)}
              {...register("free_delivery_threshold")}
            />
            <p className="text-xs text-muted-foreground">
              Qualifying subtotals at or above this amount receive free delivery (0 makes all qualifying orders free).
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
            <h2>Soft Stock Lock & Duplicate Window</h2>
          </CardTitle>
          <CardDescription>
            Control stock reservation windows, duplicate order detection, and auto-confirmation rules.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="soft_lock_reserve_window_minutes">
                Soft lock reserve window (minutes)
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
                Allowed range: 1 to 1440 minutes.
              </p>
              {errors.soft_lock_reserve_window_minutes ? (
                <p className="text-xs text-destructive">
                  {errors.soft_lock_reserve_window_minutes.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="soft_lock_low_stock_threshold">
                Soft stock reserve threshold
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
                Allowed range: 0 to 1000 units.
              </p>
              {errors.soft_lock_low_stock_threshold ? (
                <p className="text-xs text-destructive">
                  {errors.soft_lock_low_stock_threshold.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="duplicate_order_window_hours">
                Duplicate order window (hours)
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
                Allowed range: 1 to 720 hours.
              </p>
              {errors.duplicate_order_window_hours ? (
                <p className="text-xs text-destructive">
                  {errors.duplicate_order_window_hours.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <input
                id="auto_confirm_low_risk"
                type="checkbox"
                className="h-4 w-4 rounded border-input accent-primary"
                {...register("auto_confirm_low_risk")}
              />
              <Label htmlFor="auto_confirm_low_risk">
                Auto-confirm Low-risk orders
              </Label>
            </div>
            <p className="pl-6.5 text-xs text-muted-foreground">
              Automatically confirm new orders in the Low risk band (0–30) and deduct stock immediately. Orders of ৳10,000 or more are never Low risk.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>Incomplete Checkout Capture</h2>
          </CardTitle>
          <CardDescription>
            Control how often unfinished checkouts update and how long unconverted records are retained for follow-up.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="incomplete_order_throttle_seconds">
              Incomplete checkout update throttle (seconds)
            </Label>
            <Input
              id="incomplete_order_throttle_seconds"
              type="number"
              min={3}
              max={120}
              aria-invalid={Boolean(errors.incomplete_order_throttle_seconds)}
              {...register("incomplete_order_throttle_seconds", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              Allowed range: 3 to 120 seconds (default: 10 seconds).
            </p>
            {errors.incomplete_order_throttle_seconds ? (
              <p className="text-xs text-destructive">
                {errors.incomplete_order_throttle_seconds.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="incomplete_order_retention_days">
              Incomplete checkout retention (days)
            </Label>
            <Input
              id="incomplete_order_retention_days"
              type="number"
              min={1}
              max={365}
              aria-invalid={Boolean(errors.incomplete_order_retention_days)}
              {...register("incomplete_order_retention_days", {
                valueAsNumber: true,
              })}
            />
            <p className="text-xs text-muted-foreground">
              Allowed range: 1 to 365 days (default: 30 days).
            </p>
            {errors.incomplete_order_retention_days ? (
              <p className="text-xs text-destructive">
                {errors.incomplete_order_retention_days.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">
              <h2>Meta Pixel & Conversions API</h2>
            </CardTitle>
            <span
              className={
                initialSettings.meta_capi_token_configured
                  ? "inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                  : "inline-flex items-center rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-400"
              }
            >
              META_CAPI_ACCESS_TOKEN:{" "}
              {initialSettings.meta_capi_token_configured
                ? "Configured in backend .env"
                : "Not configured in backend .env"}
            </span>
          </div>
          <CardDescription>
            Configure storefront Meta Pixel tracking and deduplicated server-side Conversions API (CAPI) Purchase events. Admin traffic is always excluded.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="meta_pixel_id">Meta Pixel ID</Label>
              <Input
                id="meta_pixel_id"
                inputMode="numeric"
                placeholder="e.g. 123456789012345"
                aria-invalid={Boolean(errors.meta_pixel_id)}
                {...register("meta_pixel_id")}
              />
              <p className="text-xs text-muted-foreground">
                Numeric Pixel / Dataset ID (5–30 digits). Leave blank to disable Pixel tracking.
              </p>
              {errors.meta_pixel_id ? (
                <p className="text-xs text-destructive">
                  {errors.meta_pixel_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="meta_test_event_code">Meta Test Event Code</Label>
              <Input
                id="meta_test_event_code"
                maxLength={64}
                placeholder="e.g. TEST12345 (optional)"
                aria-invalid={Boolean(errors.meta_test_event_code)}
                {...register("meta_test_event_code")}
              />
              <p className="text-xs text-muted-foreground">
                Optional Events Manager Test Events code for verifying deduplication. Clear in production.
              </p>
              {errors.meta_test_event_code ? (
                <p className="text-xs text-destructive">
                  {errors.meta_test_event_code.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5 border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <input
                id="meta_capi_enabled"
                type="checkbox"
                className="h-4 w-4 rounded border-input accent-primary"
                {...register("meta_capi_enabled")}
              />
              <Label htmlFor="meta_capi_enabled">
                Enable Server Conversions API (CAPI)
              </Label>
            </div>
            <p className="pl-6.5 text-xs text-muted-foreground">
              Sends server-side Purchase events with hashed customer phone/district and matching event_id. Requires META_CAPI_ACCESS_TOKEN in backend environment variables.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            <h2>SEO, GA4 & Product Feeds</h2>
          </CardTitle>
          <CardDescription>
            Configure Google Analytics 4, Search Console verification, and shareable catalog feed URLs. Admin traffic is always excluded from GA4.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="ga4_measurement_id">GA4 Measurement ID</Label>
              <Input
                id="ga4_measurement_id"
                placeholder="e.g. G-XXXXXXXXXX"
                aria-invalid={Boolean(errors.ga4_measurement_id)}
                {...register("ga4_measurement_id")}
              />
              <p className="text-xs text-muted-foreground">
                Format: G-XXXXXXXXXX. Leave blank to disable GA4 tracking.
              </p>
              {errors.ga4_measurement_id ? (
                <p className="text-xs text-destructive">
                  {errors.ga4_measurement_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="google_site_verification">
                Google Search Console Verification
              </Label>
              <Input
                id="google_site_verification"
                maxLength={128}
                placeholder="Verification meta tag content token"
                aria-invalid={Boolean(errors.google_site_verification)}
                {...register("google_site_verification")}
              />
              <p className="text-xs text-muted-foreground">
                Rendered as the google-site-verification meta tag on storefront pages.
              </p>
              {errors.google_site_verification ? (
                <p className="text-xs text-destructive">
                  {errors.google_site_verification.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-3 border-t border-border pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="google_merchant_feed_url">
                Google Merchant XML Feed URL
              </Label>
              <div className="flex gap-2">
                <Input
                  id="google_merchant_feed_url"
                  value={googleMerchantFeedUrl}
                  readOnly
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void copyFeedUrl("Google Merchant feed", googleMerchantFeedUrl);
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="facebook_catalog_feed_url">
                Facebook Catalog CSV Feed URL
              </Label>
              <div className="flex gap-2">
                <Input
                  id="facebook_catalog_feed_url"
                  value={facebookCatalogFeedUrl}
                  readOnly
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    void copyFeedUrl("Facebook Catalog feed", facebookCatalogFeedUrl);
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save settings"}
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
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your current role does not have permission to view this admin section.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Shop Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure announcement bar, contact details, WhatsApp templates, delivery rates, and stock locks.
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
            <CardTitle>Something went wrong</CardTitle>
            <CardDescription>
              Could not load shop settings. Please try again.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              onClick={() => {
                void settingsQuery.refetch();
              }}
            >
              Try again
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
