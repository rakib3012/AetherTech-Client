"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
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

interface StockAdjustmentFormProps {
  variants: InventoryVariant[];
}

export function StockAdjustmentForm({ variants }: StockAdjustmentFormProps) {
  const [message, setMessage] = useState<string | null>(null);
  const adjustment = useInventoryAdjustment();
  const firstVariantId = variants[0]?.variant_id ?? 0;
  const {
    register,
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
              <select
                id="adjust-variant"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                aria-invalid={Boolean(errors.variant_id)}
                {...register("variant_id", { valueAsNumber: true })}
              >
                {variants.map((variant) => (
                  <option key={variant.variant_id} value={variant.variant_id}>
                    {variant.product_name} · {variant.sku || "No SKU"}
                  </option>
                ))}
              </select>
              {errors.variant_id?.message ? (
                <p className="text-sm text-destructive">{errors.variant_id.message}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="adjust-reason">Reason</Label>
              <select
                id="adjust-reason"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                {...register("reason", {
                  onChange: () => setValue("delta", 0),
                })}
              >
                <option value="adjustment">Adjustment</option>
                <option value="damage">Damage</option>
              </select>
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