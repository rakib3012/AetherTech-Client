"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { ApiError } from "@/lib/api/client";
import { useInventoryAdjustment } from "@/lib/hooks/api/inventory";
import type { InventoryVariant } from "@/lib/types/inventoryTypes";

const adjustmentSchema = z
  .object({
    variant_id: z.number().int().positive("Choose a variant."),
    reason: z.enum(["adjustment", "damage"]),
    delta: z.number().int().refine((value) => value !== 0, "Change cannot be zero."),
    note: z.string().trim().min(1, "A reason note is required.").max(1000),
  })
  .refine((values) => values.reason !== "damage" || values.delta < 0, {
    path: ["delta"],
    message: "Damage entries must reduce stock.",
  });

type AdjustmentFormValues = z.infer<typeof adjustmentSchema>;

const REASON_ITEMS: Record<AdjustmentFormValues["reason"], string> = {
  adjustment: "Adjustment",
  damage: "Damage",
};

interface StockAdjustmentFormProps {
  variants: InventoryVariant[];
}

export function StockAdjustmentForm({ variants }: StockAdjustmentFormProps) {
  const [message, setMessage] = useState<string | null>(null);
  const adjustment = useInventoryAdjustment();
  const firstVariantId = variants[0]?.variant_id ?? 0;
  const variantItems = variants.map((variant) => ({
    value: String(variant.variant_id),
    label: `${variant.product_name} · ${variant.sku || "No SKU"}`,
  }));
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AdjustmentFormValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      variant_id: firstVariantId,
      reason: "adjustment",
      delta: 0,
      note: "",
    },
  });

  const onSubmit = async (values: AdjustmentFormValues) => {
    setMessage(null);
    try {
      await adjustment.mutateAsync(values);
      setMessage("Stock adjustment recorded.");
    } catch (error) {
      setMessage(error instanceof ApiError ? error.detail : "Could not adjust stock.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Stock adjustment</CardTitle>
        <CardDescription>
          Super Admin only. Every adjustment requires a reason and note.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {variants.length === 0 ? (
          <p className="text-sm text-muted-foreground">No variants are available to adjust.</p>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
            <div className="space-y-2">
              <Label htmlFor="adjust-variant">Product / SKU</Label>
              <Controller
                control={control}
                name="variant_id"
                render={({ field }) => (
                  <Select
                    value={field.value ? String(field.value) : null}
                    items={variantItems}
                    onValueChange={(value) => field.onChange(value ? Number(value) : 0)}
                  >
                    <SelectTrigger
                      id="adjust-variant"
                      aria-invalid={Boolean(errors.variant_id)}
                    >
                      <SelectValue placeholder="Choose a variant" />
                    </SelectTrigger>
                    <SelectContent>
                      {variantItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.variant_id?.message ? (
                <p className="text-sm text-destructive">{errors.variant_id.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjust-reason">Reason</Label>
              <Controller
                control={control}
                name="reason"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    items={REASON_ITEMS}
                    onValueChange={(value) => {
                      if (value === "adjustment" || value === "damage") {
                        field.onChange(value);
                        setValue("delta", 0);
                      }
                    }}
                  >
                    <SelectTrigger id="adjust-reason">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="adjustment">Adjustment</SelectItem>
                      <SelectItem value="damage">Damage</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjust-delta">Stock change (+/- units)</Label>
              <Input
                id="adjust-delta"
                type="number"
                step={1}
                aria-invalid={Boolean(errors.delta)}
                {...register("delta", { valueAsNumber: true })}
              />
              {errors.delta?.message ? (
                <p className="text-sm text-destructive">{errors.delta.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjust-note">Reason and note (required)</Label>
              <Input
                id="adjust-note"
                maxLength={1000}
                aria-invalid={Boolean(errors.note)}
                {...register("note")}
              />
              {errors.note?.message ? (
                <p className="text-sm text-destructive">{errors.note.message}</p>
              ) : null}
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <Button type="submit" variant="destructive" disabled={adjustment.isPending}>
                {adjustment.isPending ? "Saving…" : "Record adjustment"}
              </Button>
              {message ? (
                <p role="status" className="text-sm text-muted-foreground">{message}</p>
              ) : null}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}