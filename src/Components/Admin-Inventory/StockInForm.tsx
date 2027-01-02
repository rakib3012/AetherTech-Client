"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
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
import { useInventoryBulkStockIn, useInventoryStockIn } from "@/lib/hooks/api/inventory";
import type { InventoryVariant } from "@/lib/types/inventoryTypes";

const stockInSchema = z.object({
  variant_id: z.number().int().positive("Choose a variant."),
  quantity: z
    .number()
    .int()
    .positive("Quantity must be a positive whole number.")
    .max(1_000_000, "Quantity cannot exceed 1,000,000."),
  note: z.string().trim().max(1000).optional(),
});
const bulkStockInSchema = z.object({
  items: z
    .array(
      z.object({
        variant_id: z.number().int().positive("Choose a variant."),
        quantity: z
          .number()
          .int()
          .positive("Quantity must be a positive whole number.")
          .max(1_000_000, "Quantity cannot exceed 1,000,000."),
      }),
    )
    .min(1, "Add at least one stock line.")
    .max(200, "Bulk stock-in supports up to 200 variants."),
  note: z.string().trim().max(1000).optional(),
});

type StockInFormValues = z.infer<typeof stockInSchema>;
type BulkStockInFormValues = z.infer<typeof bulkStockInSchema>;

interface StockInFormProps {
  variants: InventoryVariant[];
}

export function StockInForm({ variants }: StockInFormProps) {
  const [singleMessage, setSingleMessage] = useState<string | null>(null);
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);
  const singleStockIn = useInventoryStockIn();
  const bulkStockIn = useInventoryBulkStockIn();
  const firstVariantId = variants[0]?.variant_id ?? 0;
  const singleVariantItems = variants.map((variant) => ({
    value: String(variant.variant_id),
    label: `${variant.product_name} · ${variant.sku || "No SKU"} · stock ${variant.stock}`,
  }));
  const bulkVariantItems = variants.map((variant) => ({
    value: String(variant.variant_id),
    label: `${variant.product_name} · ${variant.sku || "No SKU"}`,
  }));

  const singleForm = useForm<StockInFormValues>({
    resolver: zodResolver(stockInSchema),
    defaultValues: { variant_id: firstVariantId, quantity: 1, note: "" },
  });
  const bulkForm = useForm<BulkStockInFormValues>({
    resolver: zodResolver(bulkStockInSchema),
    defaultValues: {
      items: [{ variant_id: firstVariantId, quantity: 1 }],
      note: "",
    },
  });
  const bulkItems = useFieldArray({ control: bulkForm.control, name: "items" });

  useEffect(() => {
    if (firstVariantId > 0) {
      singleForm.setValue("variant_id", firstVariantId);
      bulkForm.setValue("items.0.variant_id", firstVariantId);
    }
  }, [firstVariantId, singleForm, bulkForm]);

  const onSingleSubmit = async (values: StockInFormValues) => {
    setSingleMessage(null);
    try {
      await singleStockIn.mutateAsync({
        variant_id: values.variant_id,
        quantity: values.quantity,
        note: values.note || undefined,
      });
      setSingleMessage("Stock added.");
      singleForm.reset({ variant_id: firstVariantId, quantity: 1, note: "" });
    } catch (error) {
      setSingleMessage(error instanceof ApiError ? error.detail : "Could not add stock.");
    }
  };

  const onBulkSubmit = async (values: BulkStockInFormValues) => {
    setBulkMessage(null);
    try {
      const result = await bulkStockIn.mutateAsync({
        items: values.items,
        note: values.note || undefined,
      });
      setBulkMessage(`Stock added for ${result.processed_count} variant(s).`);
      bulkForm.reset({
        items: [{ variant_id: firstVariantId, quantity: 1 }],
        note: "",
      });
    } catch (error) {
      setBulkMessage(error instanceof ApiError ? error.detail : "Could not add bulk stock.");
    }
  };

  if (variants.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Stock in</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Add or search for a variant before stocking in.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Stock in</CardTitle>
        <CardDescription>
          Add stock to one item or add stock to multiple items at once. Works even when stock tracking is off.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8 xl:grid-cols-2">
        <form onSubmit={singleForm.handleSubmit(onSingleSubmit)} className="space-y-4" noValidate>
          <h3 className="font-semibold">Single stock-in</h3>
          <div className="space-y-2">
            <Label htmlFor="stock-in-variant">Product / SKU</Label>
            <Controller
              control={singleForm.control}
              name="variant_id"
              render={({ field }) => (
                <Select
                  value={field.value ? String(field.value) : null}
                  items={singleVariantItems}
                  onValueChange={(value) => field.onChange(value ? Number(value) : 0)}
                >
                  <SelectTrigger
                    id="stock-in-variant"
                    aria-invalid={Boolean(singleForm.formState.errors.variant_id)}
                  >
                    <SelectValue placeholder="Choose a variant" />
                  </SelectTrigger>
                  <SelectContent>
                    {singleVariantItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {singleForm.formState.errors.variant_id?.message ? (
              <p className="text-sm text-destructive">
                {singleForm.formState.errors.variant_id.message}
              </p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock-in-quantity">Quantity</Label>
            <Input
              id="stock-in-quantity"
              type="number"
              min={1}
              max={1_000_000}
              aria-invalid={Boolean(singleForm.formState.errors.quantity)}
              {...singleForm.register("quantity", { valueAsNumber: true })}
            />
            {singleForm.formState.errors.quantity?.message ? (
              <p className="text-sm text-destructive">{singleForm.formState.errors.quantity.message}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="stock-in-note">Note (optional)</Label>
            <Input id="stock-in-note" maxLength={1000} {...singleForm.register("note")} />
          </div>
          <Button type="submit" disabled={singleStockIn.isPending}>
            {singleStockIn.isPending ? "Adding…" : "Add stock"}
          </Button>
          {singleMessage ? (
            <p role="status" className="text-sm text-muted-foreground">{singleMessage}</p>
          ) : null}
        </form>

        <form onSubmit={bulkForm.handleSubmit(onBulkSubmit)} className="space-y-4" noValidate>
          <h3 className="font-semibold">Bulk stock-in</h3>
          <div className="space-y-3">
            {bulkItems.fields.map((itemField, index) => (
              <div key={itemField.id} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_8rem_auto]">
                <div className="space-y-1">
                  <Label htmlFor={`bulk-variant-${index}`} className="sr-only">
                    Variant {index + 1}
                  </Label>
                  <Controller
                    control={bulkForm.control}
                    name={`items.${index}.variant_id`}
                    render={({ field }) => (
                      <Select
                        value={field.value ? String(field.value) : null}
                        items={bulkVariantItems}
                        onValueChange={(value) => field.onChange(value ? Number(value) : 0)}
                      >
                        <SelectTrigger
                          id={`bulk-variant-${index}`}
                          aria-invalid={Boolean(
                            bulkForm.formState.errors.items?.[index]?.variant_id,
                          )}
                        >
                          <SelectValue placeholder="Choose a variant" />
                        </SelectTrigger>
                        <SelectContent>
                          {bulkVariantItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor={`bulk-quantity-${index}`} className="sr-only">
                    Quantity {index + 1}
                  </Label>
                  <Input
                    id={`bulk-quantity-${index}`}
                    type="number"
                    min={1}
                    aria-label={`Quantity for stock line ${index + 1}`}
                    aria-invalid={Boolean(bulkForm.formState.errors.items?.[index]?.quantity)}
                    {...bulkForm.register(`items.${index}.quantity`, { valueAsNumber: true })}
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  aria-label={`Remove stock line ${index + 1}`}
                  disabled={bulkItems.fields.length === 1}
                  onClick={() => bulkItems.remove(index)}
                >
                  Remove
                </Button>
                {bulkForm.formState.errors.items?.[index]?.quantity?.message ? (
                  <p className="text-xs text-destructive sm:col-span-3">
                    {bulkForm.formState.errors.items[index]?.quantity?.message}
                  </p>
                ) : null}
              </div>
            ))}
            {bulkForm.formState.errors.items?.root?.message ? (
              <p className="text-sm text-destructive">
                {bulkForm.formState.errors.items.root.message}
              </p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={bulkItems.fields.length >= 200}
            onClick={() => bulkItems.append({ variant_id: firstVariantId, quantity: 1 })}
          >
            Add another variant
          </Button>
          <div className="space-y-2">
            <Label htmlFor="bulk-stock-note">Batch note (optional)</Label>
            <Input id="bulk-stock-note" maxLength={1000} {...bulkForm.register("note")} />
          </div>
          <Button type="submit" disabled={bulkStockIn.isPending}>
            {bulkStockIn.isPending ? "Adding…" : "Add bulk stock"}
          </Button>
          {bulkMessage ? (
            <p role="status" className="text-sm text-muted-foreground">{bulkMessage}</p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}