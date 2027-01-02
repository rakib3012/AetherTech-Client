"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import { useUpdateInventorySettings } from "@/lib/hooks/api/inventory";
import type { InventorySettings } from "@/lib/types/inventoryTypes";

const settingsSchema = z.object({
  reserveWindow: z
    .number()
    .int()
    .min(1, "Must be between 1 and 1,440 minutes.")
    .max(1440, "Must be between 1 and 1,440 minutes."),
  reserveThreshold: z
    .number()
    .int()
    .min(0, "Must be between 0 and 1,000 units.")
    .max(1000, "Must be between 0 and 1,000 units."),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export function InventorySettingsForm({ settings }: { settings: InventorySettings }) {
  const [message, setMessage] = useState<string | null>(null);
  const updateSettings = useUpdateInventorySettings();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      reserveWindow: settings.soft_lock_reserve_window_minutes,
      reserveThreshold: settings.soft_lock_low_stock_threshold,
    },
  });

  useEffect(() => {
    reset({
      reserveWindow: settings.soft_lock_reserve_window_minutes,
      reserveThreshold: settings.soft_lock_low_stock_threshold,
    });
  }, [settings, reset]);

  const onSubmit = async (values: SettingsFormValues) => {
    setMessage(null);
    try {
      await updateSettings.mutateAsync({
        soft_lock_reserve_window_minutes: values.reserveWindow,
        soft_lock_low_stock_threshold: values.reserveThreshold,
      });
      setMessage("Automatic stock hold settings saved.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.detail : "Could not save stock hold settings.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Automatic Stock Hold</CardTitle>
        <CardDescription>
          Temporarily hold low-stock units during checkout until orders confirm or the hold expires.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-3" noValidate>
          <div className="space-y-2">
            <Label htmlFor="reserve-window">Hold duration (minutes, 1–1,440)</Label>
            <Input
              id="reserve-window"
              type="number"
              min={1}
              max={1440}
              aria-invalid={Boolean(errors.reserveWindow)}
              {...register("reserveWindow", { valueAsNumber: true })}
            />
            {errors.reserveWindow?.message ? (
              <p className="text-sm text-destructive">{errors.reserveWindow.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="reserve-threshold">
              Hold stock when available units drop to (0–1,000)
            </Label>
            <Input
              id="reserve-threshold"
              type="number"
              min={0}
              max={1000}
              aria-invalid={Boolean(errors.reserveThreshold)}
              {...register("reserveThreshold", { valueAsNumber: true })}
            />
            {errors.reserveThreshold?.message ? (
              <p className="text-sm text-destructive">{errors.reserveThreshold.message}</p>
            ) : null}
          </div>
          <div className="flex flex-col justify-end gap-2">
            <Button type="submit" disabled={updateSettings.isPending}>
              {updateSettings.isPending ? "Saving…" : "Save settings"}
            </Button>
            {message ? <p role="status" className="text-sm text-muted-foreground">{message}</p> : null}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}