"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { ApiError } from "@/lib/api/client";
import {
  useUpdateInventoryVariantConfig,
  useUpdateInventoryVariantCost,
  useUpdateInventoryVariantSku,
} from "@/lib/hooks/api/inventory";
import type { InventoryVariant } from "@/lib/types/inventoryTypes";

const configSchema = z.object({
  trackStock: z.boolean(),
  lowStockAlert: z.number().int().min(0).max(1_000_000),
});
const skuSchema = z.object({
  sku: z.string().trim().min(1, "Enter a SKU.").max(80, "SKU must be 80 characters or less."),
});
const costSchema = z.object({
  unitCost: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{1,10}(\.\d{1,2})?$/.test(value), {
      message: "Enter a valid amount with up to two decimal places.",
    }),
});

type ConfigValues = z.infer<typeof configSchema>;
type SkuValues = z.infer<typeof skuSchema>;
type CostValues = z.infer<typeof costSchema>;

interface VariantInventoryActionsProps {
  variant: InventoryVariant;
  canConfigure: boolean;
  canUpdateSku: boolean;
  canManageCost: boolean;
}

export function VariantInventoryActions({
  variant,
  canConfigure,
  canUpdateSku,
  canManageCost,
}: VariantInventoryActionsProps) {
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const updateConfig = useUpdateInventoryVariantConfig();
  const updateSku = useUpdateInventoryVariantSku();
  const updateCost = useUpdateInventoryVariantCost();

  const configForm = useForm<ConfigValues>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      trackStock: variant.track_stock,
      lowStockAlert: variant.low_stock_alert,
    },
  });
  const skuForm = useForm<SkuValues>({
    resolver: zodResolver(skuSchema),
    defaultValues: { sku: variant.sku },
  });
  const costForm = useForm<CostValues>({
    resolver: zodResolver(costSchema),
    defaultValues: { unitCost: variant.unit_cost ?? "" },
  });

  useEffect(() => {
    configForm.reset({
      trackStock: variant.track_stock,
      lowStockAlert: variant.low_stock_alert,
    });
    skuForm.reset({ sku: variant.sku });
    costForm.reset({ unitCost: variant.unit_cost ?? "" });
  }, [variant, configForm, skuForm, costForm]);

  const onConfigSubmit = async (values: ConfigValues) => {
    setFormMessage(null);
    try {
      await updateConfig.mutateAsync({
        variantId: variant.variant_id,
        payload: { track_stock: values.trackStock, low_stock_alert: values.lowStockAlert },
      });
      setFormMessage("Inventory settings saved.");
    } catch (error) {
      setFormMessage(error instanceof ApiError ? error.detail : "Could not save inventory settings.");
    }
  };

  const onSkuSubmit = async (values: SkuValues) => {
    setFormMessage(null);
    try {
      await updateSku.mutateAsync({
        variantId: variant.variant_id,
        payload: { sku: values.sku },
      });
      setFormMessage("SKU updated.");
    } catch (error) {
      setFormMessage(error instanceof ApiError ? error.detail : "Could not update the SKU.");
    }
  };

  const onCostSubmit = async (values: CostValues) => {
    setFormMessage(null);
    try {
      await updateCost.mutateAsync({
        variantId: variant.variant_id,
        payload: { unit_cost: values.unitCost === "" ? null : values.unitCost },
      });
      setFormMessage("Unit cost updated.");
    } catch (error) {
      setFormMessage(error instanceof ApiError ? error.detail : "Could not update unit cost.");
    }
  };

  return (
    <div className="space-y-3">
      {canConfigure ? (
        <form onSubmit={configForm.handleSubmit(onConfigSubmit)} className="space-y-2" noValidate>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" className="size-4 accent-primary" {...configForm.register("trackStock")} />
            Track stock
          </label>
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Label htmlFor={`low-stock-${variant.variant_id}`} className="text-xs">
                Variant low-stock alert
              </Label>
              <Input
                id={`low-stock-${variant.variant_id}`}
                className="mt-1 h-9"
                type="number"
                min={0}
                aria-invalid={Boolean(configForm.formState.errors.lowStockAlert)}
                {...configForm.register("lowStockAlert", { valueAsNumber: true })}
              />
            </div>
            <Button
              type="submit"
              size="sm"
              variant="outline"
              disabled={updateConfig.isPending}
            >
              Save
            </Button>
          </div>
          {configForm.formState.errors.lowStockAlert?.message ? (
            <p className="text-xs text-destructive">
              {configForm.formState.errors.lowStockAlert.message}
            </p>
          ) : null}
        </form>
      ) : null}

      {canUpdateSku ? (
        <form onSubmit={skuForm.handleSubmit(onSkuSubmit)} className="space-y-1.5" noValidate>
          <Label htmlFor={`sku-${variant.variant_id}`} className="text-xs">Update SKU</Label>
          <div className="flex gap-2">
            <Input
              id={`sku-${variant.variant_id}`}
              className="h-9"
              aria-invalid={Boolean(skuForm.formState.errors.sku)}
              {...skuForm.register("sku")}
            />
            <Button type="submit" size="sm" variant="outline" disabled={updateSku.isPending}>
              Save
            </Button>
          </div>
          {skuForm.formState.errors.sku?.message ? (
            <p className="text-xs text-destructive">{skuForm.formState.errors.sku.message}</p>
          ) : null}
        </form>
      ) : null}

      {canManageCost ? (
        <form onSubmit={costForm.handleSubmit(onCostSubmit)} className="space-y-1.5" noValidate>
          <Label htmlFor={`cost-${variant.variant_id}`} className="text-xs">
            Unit cost (BDT)
          </Label>
          <div className="flex gap-2">
            <Input
              id={`cost-${variant.variant_id}`}
              className="h-9"
              inputMode="decimal"
              aria-invalid={Boolean(costForm.formState.errors.unitCost)}
              {...costForm.register("unitCost")}
            />
            <Button type="submit" size="sm" variant="outline" disabled={updateCost.isPending}>
              Save
            </Button>
          </div>
          {costForm.formState.errors.unitCost?.message ? (
            <p className="text-xs text-destructive">{costForm.formState.errors.unitCost.message}</p>
          ) : null}
        </form>
      ) : null}

      {formMessage ? <p role="status" className="text-xs text-muted-foreground">{formMessage}</p> : null}
    </div>
  );
}