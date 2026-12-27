"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import { Badge } from "@/Components/ui/badge";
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
import {
  useCreateProductVariant,
  useDeleteProductVariant,
  useUpdateProductVariant,
} from "@/lib/hooks/api/adminProducts";
import type {
  AdminProduct,
  AdminProductVariant,
  AdminProductVariantCreatePayload,
  AdminProductVariantUpdatePayload,
} from "@/lib/types/adminProductTypes";
import {
  adminVariantCreateFormSchema,
  adminVariantEditFormSchema,
  parseOptionPairs,
  type AdminVariantCreateFormValues,
  type AdminVariantEditFormValues,
  type OptionPair,
} from "@/lib/validation/adminProductSchemas";

function OptionsEditor({
  pairs,
  onChange,
  disabled,
}: {
  pairs: OptionPair[];
  onChange: (next: OptionPair[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label>Options (key / value)</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onChange([...pairs, { key: "", value: "" }])}
        >
          Add option
        </Button>
      </div>
      {pairs.length === 0 ? (
        <p className="text-xs text-muted-foreground">
          No options defined (e.g., Color = Black, Storage = 256GB).
        </p>
      ) : (
        <div className="space-y-2">
          {pairs.map((pair, idx) => (
            <div key={idx} className="grid grid-cols-[1fr_1fr_auto] gap-2">
              <Input
                value={pair.key}
                disabled={disabled}
                placeholder="Key (e.g. Color)"
                onChange={(e) => {
                  const next = pairs.map((item, i) =>
                    i === idx ? { ...item, key: e.target.value } : item,
                  );
                  onChange(next);
                }}
              />
              <Input
                value={pair.value}
                disabled={disabled}
                placeholder="Value (e.g. Black)"
                onChange={(e) => {
                  const next = pairs.map((item, i) =>
                    i === idx ? { ...item, value: e.target.value } : item,
                  );
                  onChange(next);
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={() => onChange(pairs.filter((_, i) => i !== idx))}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CreateVariantForm({
  productId,
  defaultPrice,
  canViewCost,
  onClose,
}: {
  productId: number;
  defaultPrice: string;
  canViewCost: boolean;
  onClose: () => void;
}) {
  const createVariant = useCreateProductVariant();
  const [optionPairs, setOptionPairs] = useState<OptionPair[]>([]);
  const [optionError, setOptionError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminVariantCreateFormValues>({
    resolver: zodResolver(adminVariantCreateFormSchema),
    defaultValues: {
      sku: "",
      price: defaultPrice,
      stock: "0",
      track_stock: true,
      low_stock_alert: "3",
      unit_cost: "",
      is_active: true,
    },
  });

  const onSubmit = async (values: AdminVariantCreateFormValues) => {
    const parsedOptions = parseOptionPairs(optionPairs);
    if (!parsedOptions.ok) {
      setOptionError(parsedOptions.error);
      return;
    }
    setOptionError(null);

    const payload: AdminProductVariantCreatePayload = {
      sku: values.sku.trim(),
      options: parsedOptions.options,
      price: values.price.trim(),
      stock: Number.parseInt(values.stock, 10),
      track_stock: values.track_stock,
      low_stock_alert: Number.parseInt(values.low_stock_alert, 10),
      is_active: values.is_active,
      ...(canViewCost && values.unit_cost.trim() !== ""
        ? { unit_cost: values.unit_cost.trim() }
        : {}),
    };

    try {
      await createVariant.mutateAsync({ productId, payload });
      toast.success("Variant created.");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to create variant.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-lg border border-border bg-muted/20 p-4"
      noValidate
    >
      <h3 className="text-sm font-semibold">Add new variant</h3>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="new-variant-sku">SKU *</Label>
          <Input id="new-variant-sku" {...register("sku")} />
          {errors.sku ? (
            <p className="text-xs text-destructive">{errors.sku.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-variant-price">Price (BDT) *</Label>
          <Input id="new-variant-price" {...register("price")} />
          {errors.price ? (
            <p className="text-xs text-destructive">{errors.price.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-variant-stock">Initial stock *</Label>
          <Input id="new-variant-stock" type="number" min={0} {...register("stock")} />
          {errors.stock ? (
            <p className="text-xs text-destructive">{errors.stock.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="new-variant-alert">Low-stock alert *</Label>
          <Input
            id="new-variant-alert"
            type="number"
            min={0}
            {...register("low_stock_alert")}
          />
          {errors.low_stock_alert ? (
            <p className="text-xs text-destructive">
              {errors.low_stock_alert.message}
            </p>
          ) : null}
        </div>
        {canViewCost ? (
          <div className="space-y-1.5">
            <Label htmlFor="new-variant-cost">Unit cost (BDT)</Label>
            <Input
              id="new-variant-cost"
              placeholder="Optional"
              {...register("unit_cost")}
            />
            {errors.unit_cost ? (
              <p className="text-xs text-destructive">{errors.unit_cost.message}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <OptionsEditor pairs={optionPairs} onChange={setOptionPairs} />
      {optionError ? <p className="text-xs text-destructive">{optionError}</p> : null}

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("track_stock")} />
          Track stock
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("is_active")} />
          Active
        </label>
      </div>

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={createVariant.isPending}>
          {createVariant.isPending ? "Saving..." : "Create variant"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function EditVariantForm({
  productId,
  variant,
  canViewCost,
  canUpdateSku,
  canConfigureInventory,
  onClose,
}: {
  productId: number;
  variant: AdminProductVariant;
  canViewCost: boolean;
  canUpdateSku: boolean;
  canConfigureInventory: boolean;
  onClose: () => void;
}) {
  const updateVariant = useUpdateProductVariant();
  const [optionPairs, setOptionPairs] = useState<OptionPair[]>(() =>
    Object.entries(variant.options ?? {}).map(([key, value]) => ({ key, value })),
  );
  const [optionError, setOptionError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminVariantEditFormValues>({
    resolver: zodResolver(adminVariantEditFormSchema),
    defaultValues: {
      sku: variant.sku,
      price: variant.price,
      track_stock: variant.track_stock,
      low_stock_alert: String(variant.low_stock_alert),
      unit_cost: variant.unit_cost ?? "",
      is_active: variant.is_active,
    },
  });

  const onSubmit = async (values: AdminVariantEditFormValues) => {
    const parsedOptions = parseOptionPairs(optionPairs);
    if (!parsedOptions.ok) {
      setOptionError(parsedOptions.error);
      return;
    }
    setOptionError(null);

    const payload: AdminProductVariantUpdatePayload = {
      options: parsedOptions.options,
      price: values.price.trim(),
      is_active: values.is_active,
    };

    if (canUpdateSku && values.sku.trim() !== variant.sku) {
      payload.sku = values.sku.trim();
    }
    if (canConfigureInventory) {
      payload.track_stock = values.track_stock;
      payload.low_stock_alert = Number.parseInt(values.low_stock_alert, 10);
    }
    if (canViewCost) {
      payload.unit_cost =
        values.unit_cost.trim() === "" ? null : values.unit_cost.trim();
    }

    try {
      await updateVariant.mutateAsync({
        productId,
        variantId: variant.id,
        payload,
      });
      toast.success("Variant updated.");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to update variant.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-lg border border-border bg-muted/20 p-4"
      noValidate
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Edit variant #{variant.id}</h3>
        <span className="text-xs text-muted-foreground">
          Current stock: {variant.stock} —{" "}
          <Link href="/admin/inventory" className="underline">
            Manage stock in Inventory
          </Link>
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor={`edit-sku-${variant.id}`}>SKU</Label>
          <Input
            id={`edit-sku-${variant.id}`}
            disabled={!canUpdateSku}
            {...register("sku")}
          />
          {!canUpdateSku ? (
            <p className="text-xs text-muted-foreground">
              Requires SKU update permission.
            </p>
          ) : null}
          {errors.sku ? (
            <p className="text-xs text-destructive">{errors.sku.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`edit-price-${variant.id}`}>Price (BDT) *</Label>
          <Input id={`edit-price-${variant.id}`} {...register("price")} />
          {errors.price ? (
            <p className="text-xs text-destructive">{errors.price.message}</p>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`edit-alert-${variant.id}`}>Low-stock alert</Label>
          <Input
            id={`edit-alert-${variant.id}`}
            type="number"
            min={0}
            disabled={!canConfigureInventory}
            {...register("low_stock_alert")}
          />
          {errors.low_stock_alert ? (
            <p className="text-xs text-destructive">
              {errors.low_stock_alert.message}
            </p>
          ) : null}
        </div>
        {canViewCost ? (
          <div className="space-y-1.5">
            <Label htmlFor={`edit-cost-${variant.id}`}>Unit cost (BDT)</Label>
            <Input
              id={`edit-cost-${variant.id}`}
              placeholder="Optional"
              {...register("unit_cost")}
            />
            {errors.unit_cost ? (
              <p className="text-xs text-destructive">{errors.unit_cost.message}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <OptionsEditor pairs={optionPairs} onChange={setOptionPairs} />
      {optionError ? <p className="text-xs text-destructive">{optionError}</p> : null}

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            disabled={!canConfigureInventory}
            {...register("track_stock")}
          />
          Track stock
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" {...register("is_active")} />
          Active
        </label>
      </div>

      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={updateVariant.isPending}>
          {updateVariant.isPending ? "Saving..." : "Save variant"}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function AdminProductVariantsSection({
  product,
  permissions,
}: {
  product: AdminProduct;
  permissions: string[];
}) {
  const canManage = permissions.includes("product:manage");
  const canViewCost = permissions.includes("inventory:cost");
  const canUpdateSku = permissions.includes("inventory:sku_update");
  const canConfigureInventory = permissions.includes("inventory:configure");

  const [adding, setAdding] = useState(false);
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const deleteVariant = useDeleteProductVariant();
  const editingVariant =
    product.variants.find((v) => v.id === editingVariantId) ?? null;

  const handleDelete = async (variantId: number) => {
    try {
      await deleteVariant.mutateAsync({ productId: product.id, variantId });
      setConfirmDeleteId(null);
      if (editingVariantId === variantId) {
        setEditingVariantId(null);
      }
      toast.success("Variant deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to delete variant.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base">Variants ({product.variants.length})</CardTitle>
          <CardDescription>
            Stock quantities are managed exclusively in{" "}
            <Link href="/admin/inventory" className="underline">
              Inventory
            </Link>
            .
          </CardDescription>
        </div>
        {canManage && product.product_type === "variable" ? (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingVariantId(null);
              setAdding((prev) => !prev);
            }}
          >
            {adding ? "Close form" : "Add variant"}
          </Button>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {canManage && product.product_type === "single" ? (
          <p className="text-xs text-muted-foreground">
            Single products have exactly 1 variant. Switch product type to Variable and
            save to add more variants.
          </p>
        ) : null}

        {adding && canManage ? (
          <CreateVariantForm
            productId={product.id}
            defaultPrice={product.price}
            canViewCost={canViewCost}
            onClose={() => setAdding(false)}
          />
        ) : null}

        {editingVariant && canManage ? (
          <EditVariantForm
            key={editingVariant.id}
            productId={product.id}
            variant={editingVariant}
            canViewCost={canViewCost}
            canUpdateSku={canUpdateSku}
            canConfigureInventory={canConfigureInventory}
            onClose={() => setEditingVariantId(null)}
          />
        ) : null}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-muted-foreground">
                <th className="py-2 pr-4 font-medium">SKU</th>
                <th className="py-2 pr-4 font-medium">Options</th>
                <th className="py-2 pr-4 font-medium">Price</th>
                <th className="py-2 pr-4 font-medium">Stock</th>
                {canViewCost ? (
                  <th className="py-2 pr-4 font-medium">Unit cost</th>
                ) : null}
                <th className="py-2 pr-4 font-medium">Status</th>
                {canManage ? (
                  <th className="py-2 text-right font-medium">Actions</th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {product.variants.map((variant) => {
                const optionEntries = Object.entries(variant.options ?? {});
                return (
                  <tr
                    key={variant.id}
                    className="border-b border-border/60 align-middle last:border-b-0"
                  >
                    <td className="py-2.5 pr-4 font-mono text-xs">{variant.sku}</td>
                    <td className="py-2.5 pr-4">
                      {optionEntries.length === 0 ? (
                        <span className="text-xs text-muted-foreground">Default</span>
                      ) : (
                        <div className="flex flex-wrap gap-1">
                          {optionEntries.map(([k, v]) => (
                            <Badge key={k} variant="outline" className="text-xs">
                              {k}: {v}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {formatMoney(variant.price)}
                    </td>
                    <td className="py-2.5 pr-4 text-xs">
                      <span className="font-medium">{variant.stock}</span>
                      {!variant.track_stock ? (
                        <span className="ml-1 text-muted-foreground">(untracked)</span>
                      ) : (
                        <span className="ml-1 text-muted-foreground">
                          (alert ≤ {variant.low_stock_alert})
                        </span>
                      )}
                    </td>
                    {canViewCost ? (
                      <td className="py-2.5 pr-4 tabular-nums text-xs">
                        {variant.unit_cost !== null
                          ? formatMoney(variant.unit_cost)
                          : "—"}
                      </td>
                    ) : null}
                    <td className="py-2.5 pr-4">
                      <Badge variant={variant.is_active ? "default" : "secondary"}>
                        {variant.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    {canManage ? (
                      <td className="py-2.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAdding(false);
                              setEditingVariantId(variant.id);
                            }}
                          >
                            Edit
                          </Button>
                          {product.variants.length > 1 ? (
                            confirmDeleteId === variant.id ? (
                              <>
                                <Button
                                  type="button"
                                  variant="destructive"
                                  size="sm"
                                  disabled={deleteVariant.isPending}
                                  onClick={() => handleDelete(variant.id)}
                                >
                                  Confirm
                                </Button>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  Cancel
                                </Button>
                              </>
                            ) : (
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setConfirmDeleteId(variant.id)}
                              >
                                Delete
                              </Button>
                            )
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
