"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { AdminProductCreateForm } from "@/Components/Admin-Products/AdminProductCreateForm";
import { AdminProductImagesSection } from "@/Components/Admin-Products/AdminProductImagesSection";
import { AdminProductsSkeleton } from "@/Components/Admin-Products/AdminProductsSkeleton";
import { AdminProductVariantsSection } from "@/Components/Admin-Products/AdminProductVariantsSection";
import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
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
import {
  useCreateAdminProduct,
  useGetAdminProduct,
  useGetCatalogBrands,
  useGetCatalogCategories,
  useGetCategoryAttributes,
  useGetPublicCatalogBrands,
  useGetPublicCatalogCategories,
  useUpdateAdminProduct,
} from "@/lib/hooks/api/adminProducts";
import type {
  AdminProduct,
  AdminProductCreatePayload,
  AdminProductUpdatePayload,
  CatalogAttributeDef,
  CatalogLookupItem,
} from "@/lib/types/adminProductTypes";
import {
  adminProductFormSchema,
  type AdminProductFormValues,
} from "@/lib/validation/adminProductSchemas";

const PRODUCT_TYPE_ITEMS: Record<
  AdminProductFormValues["product_type"],
  string
> = {
  single: "Single",
  variable: "Variable",
};

const BOOLEAN_SPEC_ITEMS: Record<"__none__" | "true" | "false", string> = {
  __none__: "Not set",
  true: "Yes",
  false: "No",
};

function buildDefaultValues(product?: AdminProduct): AdminProductFormValues {
  if (!product) {
    return {
      name: "",
      slug: "",
      category_id: "",
      brand_id: "",
      product_type: "single",
      price: "",
      offer_price: "",
      warranty_type: "",
      warranty_months: "",
      delivery_charge: "",
      always_charge_delivery: false,
      free_delivery: false,
      always_reserve: false,
      best_selling_pin: false,
      short_description: "",
      description: "",
      seo_title: "",
      seo_description: "",
      is_active: true,
      initial_sku: "",
      initial_stock: "0",
      initial_track_stock: true,
      initial_low_stock_alert: "3",
      initial_unit_cost: "",
    };
  }

  return {
    name: product.name,
    slug: product.slug,
    category_id: String(product.category_id),
    brand_id: product.brand_id !== null ? String(product.brand_id) : "",
    product_type: product.product_type,
    price: product.price,
    offer_price: product.offer_price ?? "",
    warranty_type: product.warranty_type ?? "",
    warranty_months:
      product.warranty_months !== null ? String(product.warranty_months) : "",
    delivery_charge: product.delivery_charge ?? "",
    always_charge_delivery: product.always_charge_delivery,
    free_delivery: product.free_delivery,
    always_reserve: product.always_reserve,
    best_selling_pin: product.best_selling_pin,
    short_description: product.short_description ?? "",
    description: product.description ?? "",
    seo_title: product.seo?.title ?? "",
    seo_description: product.seo?.description ?? "",
    is_active: product.is_active,
    initial_sku: "",
    initial_stock: "0",
    initial_track_stock: true,
    initial_low_stock_alert: "3",
    initial_unit_cost: "",
  };
}

function coerceSpecsPayload(
  rawSpecs: Record<string, string | boolean>,
  attributeDefs: CatalogAttributeDef[],
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const attr of attributeDefs) {
    const raw = rawSpecs[attr.key];
    if (raw === undefined || raw === "") continue;
    if (attr.type === "boolean") {
      if (raw === true || raw === "true") {
        result[attr.key] = true;
      } else if (raw === false || raw === "false") {
        result[attr.key] = false;
      }
      continue;
    }
    if (attr.type === "number") {
      const numeric = Number(raw);
      if (!Number.isNaN(numeric)) {
        result[attr.key] = numeric;
      }
      continue;
    }
    if (typeof raw === "string" && raw.trim() !== "") {
      result[attr.key] = raw.trim();
    }
  }
  return result;
}

function initialSpecsState(
  specs: Record<string, unknown> | undefined,
): Record<string, string | boolean> {
  const initial: Record<string, string | boolean> = {};
  if (!specs) return initial;
  for (const [key, value] of Object.entries(specs)) {
    if (typeof value === "boolean") {
      initial[key] = value;
    } else if (value !== null && value !== undefined) {
      initial[key] = String(value);
    }
  }
  return initial;
}

function areSpecsEqual(
  left: Record<string, string | boolean>,
  right: Record<string, string | boolean>,
): boolean {
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    if ((left[key] ?? "") !== (right[key] ?? "")) {
      return false;
    }
  }
  return true;
}

type SubmitIntent = "manage" | "add_another" | "save" | "save_and_back";

function ProductFormInner({
  product,
  categories,
  brands,
  canManage,
  canViewCost,
  canReadCatalog,
}: {
  product?: AdminProduct;
  categories: CatalogLookupItem[];
  brands: CatalogLookupItem[];
  canManage: boolean;
  canViewCost: boolean;
  canReadCatalog: boolean;
}) {
  const router = useRouter();
  const isEdit = Boolean(product);

  const createProduct = useCreateAdminProduct();
  const updateProduct = useUpdateAdminProduct();

  const [savedSpecs, setSavedSpecs] = useState<Record<string, string | boolean>>(
    () => initialSpecsState(product?.specs),
  );
  const [specValues, setSpecValues] = useState<Record<string, string | boolean>>(
    () => initialSpecsState(product?.specs),
  );
  const [skuError, setSkuError] = useState<string | null>(null);

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<AdminProductFormValues>({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: buildDefaultValues(product),
  });

  const hasUnsavedChanges = isDirty || !areSpecsEqual(specValues, savedSpecs);

  const watchedCategoryId = useWatch({ control, name: "category_id" }) ?? "";
  const watchedBrandId = useWatch({ control, name: "brand_id" }) ?? "";
  const watchedProductType =
    useWatch({ control, name: "product_type" }) ?? "single";
  const parsedCategoryId = /^\d+$/.test(watchedCategoryId)
    ? Number.parseInt(watchedCategoryId, 10)
    : 0;

  const categoryItems = [
    ...(product && !categories.some((cat) => cat.id === product.category_id)
      ? [
          {
            value: String(product.category_id),
            label: `Category #${product.category_id}`,
          },
        ]
      : []),
    ...categories.map((cat) => ({
      value: String(cat.id),
      label: cat.name,
    })),
  ];

  const brandItems = [
    { value: "__none__", label: "No brand" },
    ...(product &&
    product.brand_id !== null &&
    !brands.some((brand) => brand.id === product.brand_id)
      ? [
          {
            value: String(product.brand_id),
            label: `Brand #${product.brand_id}`,
          },
        ]
      : []),
    ...brands.map((brand) => ({
      value: String(brand.id),
      label: brand.name,
    })),
  ];

  const attributesQuery = useGetCategoryAttributes(parsedCategoryId, {
    enabled: canReadCatalog && parsedCategoryId > 0,
  });
  const attributeDefs = attributesQuery.data?.items ?? [];

  const submitProduct = async (
    values: AdminProductFormValues,
    intent: SubmitIntent,
  ) => {
    if (!canManage) return;

    if (!isEdit && values.initial_sku.trim() === "") {
      setSkuError("Initial variant SKU is required when creating a product.");
      return;
    }
    setSkuError(null);

    const seoPayload =
      values.seo_title.trim() || values.seo_description.trim()
        ? {
            title: values.seo_title.trim() || null,
            description: values.seo_description.trim() || null,
          }
        : null;

    const specsPayload =
      attributeDefs.length > 0
        ? coerceSpecsPayload(specValues, attributeDefs)
        : product && parsedCategoryId === product.category_id
          ? (product.specs ?? {})
          : {};

    const sharedFields = {
      name: values.name.trim(),
      slug: values.slug.trim() || null,
      category_id: Number.parseInt(values.category_id, 10),
      brand_id:
        values.brand_id.trim() === ""
          ? null
          : Number.parseInt(values.brand_id, 10),
      product_type: values.product_type,
      price: values.price.trim(),
      offer_price:
        values.offer_price.trim() === "" ? null : values.offer_price.trim(),
      specs: specsPayload,
      warranty_type: values.warranty_type.trim() || null,
      warranty_months:
        values.warranty_months.trim() === ""
          ? null
          : Number.parseInt(values.warranty_months, 10),
      delivery_charge:
        values.delivery_charge.trim() === ""
          ? null
          : values.delivery_charge.trim(),
      always_charge_delivery: values.always_charge_delivery,
      free_delivery: values.free_delivery,
      always_reserve: values.always_reserve,
      best_selling_pin: values.best_selling_pin,
      short_description: values.short_description.trim() || null,
      description: values.description.trim() || null,
      seo: seoPayload,
      is_active: values.is_active,
    };

    try {
      if (product) {
        const updatePayload: AdminProductUpdatePayload = sharedFields;
        await updateProduct.mutateAsync({
          productId: product.id,
          payload: updatePayload,
        });
        reset(values);
        setSavedSpecs({ ...specValues });
        toast.success("Product updated.");
        if (intent === "save_and_back") {
          router.push("/admin/products");
        }
      } else {
        const createPayload: AdminProductCreatePayload = {
          ...sharedFields,
          variants: [
            {
              sku: values.initial_sku.trim(),
              options: {},
              price: values.price.trim(),
              stock: Number.parseInt(values.initial_stock || "0", 10),
              track_stock: values.initial_track_stock,
              low_stock_alert: Number.parseInt(
                values.initial_low_stock_alert || "3",
                10,
              ),
              is_active: true,
              ...(canViewCost && values.initial_unit_cost.trim() !== ""
                ? { unit_cost: values.initial_unit_cost.trim() }
                : {}),
            },
          ],
        };
        const created = await createProduct.mutateAsync(createPayload);
        reset(buildDefaultValues());
        setSpecValues({});
        setSavedSpecs({});
        setSkuError(null);
        if (intent === "add_another") {
          toast.success("Product created. Form reset for next product.");
        } else {
          toast.success(
            "Product created. You can now manage variants and upload images below.",
          );
          router.push(`/admin/products/${created.id}`);
        }
      }
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to save product.",
      );
    }
  };

  const handleResetChanges = () => {
    reset(buildDefaultValues(product));
    setSpecValues({ ...savedSpecs });
    setSkuError(null);
  };

  const saving = createProduct.isPending || updateProduct.isPending;

  return (
    <form
      onSubmit={handleSubmit((values) =>
        submitProduct(values, isEdit ? "save" : "manage"),
      )}
      className="space-y-6"
      noValidate
    >
      <Card id="section-details" className="scroll-mt-20">
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">Basic details</CardTitle>
            <CardDescription>
              Core catalog identity, category, brand, and pricing (BDT).
            </CardDescription>
          </div>
          {isEdit && hasUnsavedChanges ? (
            <Badge variant="secondary">Unsaved changes</Badge>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Product name *</Label>
              <Input id="prod-name" disabled={!canManage} {...register("name")} />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-slug">Slug</Label>
              <Input
                id="prod-slug"
                placeholder="Auto-generated if left blank"
                disabled={!canManage}
                {...register("slug")}
              />
              {errors.slug ? (
                <p className="text-xs text-destructive">{errors.slug.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-category">Category *</Label>
              <Select
                value={watchedCategoryId || null}
                items={categoryItems}
                disabled={!canManage}
                onValueChange={(value) =>
                  setValue("category_id", value ?? "", {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger
                  id="prod-category"
                  aria-invalid={Boolean(errors.category_id)}
                >
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category_id ? (
                <p className="text-xs text-destructive">
                  {errors.category_id.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-brand">Brand</Label>
              <Select
                value={watchedBrandId || "__none__"}
                items={brandItems}
                disabled={!canManage}
                onValueChange={(value) =>
                  setValue(
                    "brand_id",
                    !value || value === "__none__" ? "" : value,
                    {
                      shouldValidate: true,
                      shouldDirty: true,
                    },
                  )
                }
              >
                <SelectTrigger id="prod-brand">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {brandItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-type">Product type *</Label>
              <Select
                value={watchedProductType}
                items={PRODUCT_TYPE_ITEMS}
                disabled={!canManage}
                onValueChange={(value) => {
                  if (value === "single" || value === "variable") {
                    setValue("product_type", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                }}
              >
                <SelectTrigger id="prod-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="variable">Variable</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Base price (BDT) *</Label>
                <Input id="prod-price" disabled={!canManage} {...register("price")} />
                {errors.price ? (
                  <p className="text-xs text-destructive">{errors.price.message}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prod-offer-price">Offer price (BDT)</Label>
                <Input
                  id="prod-offer-price"
                  placeholder="Optional"
                  disabled={!canManage}
                  {...register("offer_price")}
                />
                {errors.offer_price ? (
                  <p className="text-xs text-destructive">
                    {errors.offer_price.message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="prod-warranty-type">Warranty type</Label>
              <Input
                id="prod-warranty-type"
                placeholder="e.g. Official, Brand"
                disabled={!canManage}
                {...register("warranty_type")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-warranty-months">Warranty months</Label>
              <Input
                id="prod-warranty-months"
                type="number"
                min={0}
                disabled={!canManage}
                {...register("warranty_months")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-delivery-charge">Delivery charge override (BDT)</Label>
              <Input
                id="prod-delivery-charge"
                placeholder="Default zone rate"
                disabled={!canManage}
                {...register("delivery_charge")}
              />
              {errors.delivery_charge ? (
                <p className="text-xs text-destructive">
                  {errors.delivery_charge.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canManage}
                {...register("always_charge_delivery")}
              />
              Always charge delivery
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canManage}
                {...register("free_delivery")}
              />
              Free delivery
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canManage}
                {...register("always_reserve")}
              />
              Always reserve stock
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canManage}
                {...register("best_selling_pin")}
              />
              Pin as best selling
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={!canManage}
                {...register("is_active")}
              />
              Active
            </label>
          </div>
          {errors.free_delivery ? (
            <p className="text-xs text-destructive">{errors.free_delivery.message}</p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="prod-short-desc">Short description</Label>
            <textarea
              id="prod-short-desc"
              rows={2}
              disabled={!canManage}
              {...register("short_description")}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-desc">Full description</Label>
            <textarea
              id="prod-desc"
              rows={4}
              disabled={!canManage}
              {...register("description")}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      <Card id="section-specifications" className="scroll-mt-20">
        <CardHeader>
          <CardTitle className="text-base">Category specifications</CardTitle>
          <CardDescription>
            Dynamic specifications defined for the selected category.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!canReadCatalog ? (
            (() => {
              const savedEntries = Object.entries(product?.specs ?? {}).filter(
                ([, value]) =>
                  value !== null && value !== undefined && value !== "",
              );
              if (savedEntries.length === 0) {
                return (
                  <p className="text-sm text-muted-foreground">
                    No specifications recorded.
                  </p>
                );
              }
              return (
                <dl className="grid gap-3 sm:grid-cols-2">
                  {savedEntries.map(([key, value]) => (
                    <div
                      key={key}
                      className="rounded-md border border-border/60 px-3 py-2 text-sm"
                    >
                      <dt className="text-xs font-medium capitalize text-muted-foreground">
                        {key.replace(/_/g, " ")}
                      </dt>
                      <dd className="mt-0.5 font-medium text-foreground">
                        {typeof value === "boolean"
                          ? value
                            ? "Yes"
                            : "No"
                          : String(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              );
            })()
          ) : parsedCategoryId <= 0 ? (
            <p className="text-sm text-muted-foreground">
              Select a category above to load its attribute definitions.
            </p>
          ) : attributesQuery.isPending ? (
            <p className="text-sm text-muted-foreground">Loading specifications...</p>
          ) : attributeDefs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No attribute definitions configured for this category.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {attributeDefs.map((attr) => {
                const currentValue = specValues[attr.key];
                const labelText = attr.unit
                  ? `${attr.label} (${attr.unit})`
                  : attr.label;

                if (attr.type === "boolean") {
                  const selectVal: "__none__" | "true" | "false" =
                    currentValue === true || currentValue === "true"
                      ? "true"
                      : currentValue === false || currentValue === "false"
                        ? "false"
                        : "__none__";
                  return (
                    <div key={attr.id} className="space-y-1.5">
                      <Label htmlFor={`spec-${attr.key}`}>{labelText}</Label>
                      <Select
                        value={selectVal}
                        items={BOOLEAN_SPEC_ITEMS}
                        disabled={!canManage}
                        onValueChange={(value) =>
                          setSpecValues((prev) => ({
                            ...prev,
                            [attr.key]:
                              !value || value === "__none__" ? "" : value,
                          }))
                        }
                      >
                        <SelectTrigger id={`spec-${attr.key}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">Not set</SelectItem>
                          <SelectItem value="true">Yes</SelectItem>
                          <SelectItem value="false">No</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  );
                }

                if (attr.type === "select" && attr.options && attr.options.length > 0) {
                  const selectSpecItems = [
                    { value: "__none__", label: "Select value" },
                    ...attr.options.map((opt) => ({
                      value: opt,
                      label: opt,
                    })),
                  ];
                  const selectedOption =
                    typeof currentValue === "string" && currentValue !== ""
                      ? currentValue
                      : "__none__";
                  return (
                    <div key={attr.id} className="space-y-1.5">
                      <Label htmlFor={`spec-${attr.key}`}>{labelText}</Label>
                      <Select
                        value={selectedOption}
                        items={selectSpecItems}
                        disabled={!canManage}
                        onValueChange={(value) =>
                          setSpecValues((prev) => ({
                            ...prev,
                            [attr.key]:
                              !value || value === "__none__" ? "" : value,
                          }))
                        }
                      >
                        <SelectTrigger id={`spec-${attr.key}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {selectSpecItems.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  );
                }

                return (
                  <div key={attr.id} className="space-y-1.5">
                    <Label htmlFor={`spec-${attr.key}`}>{labelText}</Label>
                    <Input
                      id={`spec-${attr.key}`}
                      type={attr.type === "number" ? "number" : "text"}
                      step={attr.type === "number" ? "any" : undefined}
                      disabled={!canManage}
                      value={typeof currentValue === "string" ? currentValue : ""}
                      onChange={(e) =>
                        setSpecValues((prev) => ({
                          ...prev,
                          [attr.key]: e.target.value,
                        }))
                      }
                    />
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {!isEdit ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Initial variant</CardTitle>
            <CardDescription>
              Every product requires at least one initial SKU. Additional variants and
              images can be added right after creating the product.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="init-sku">SKU *</Label>
                <Input id="init-sku" {...register("initial_sku")} />
                {skuError ? (
                  <p className="text-xs text-destructive">{skuError}</p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="init-stock">Initial stock</Label>
                <Input
                  id="init-stock"
                  type="number"
                  min={0}
                  {...register("initial_stock")}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="init-alert">Low-stock alert</Label>
                <Input
                  id="init-alert"
                  type="number"
                  min={0}
                  {...register("initial_low_stock_alert")}
                />
              </div>
              {canViewCost ? (
                <div className="space-y-1.5">
                  <Label htmlFor="init-cost">Unit cost (BDT)</Label>
                  <Input
                    id="init-cost"
                    placeholder="Optional"
                    {...register("initial_unit_cost")}
                  />
                </div>
              ) : null}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("initial_track_stock")} />
              Track stock for initial variant
            </label>
          </CardContent>
        </Card>
      ) : null}

      <Card id="section-seo" className="scroll-mt-20">
        <CardHeader>
          <CardTitle className="text-base">SEO metadata</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="prod-seo-title">SEO title</Label>
            <Input
              id="prod-seo-title"
              disabled={!canManage}
              {...register("seo_title")}
            />
            {errors.seo_title ? (
              <p className="text-xs text-destructive">{errors.seo_title.message}</p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prod-seo-desc">SEO description</Label>
            <Input
              id="prod-seo-desc"
              disabled={!canManage}
              {...register("seo_description")}
            />
            {errors.seo_description ? (
              <p className="text-xs text-destructive">
                {errors.seo_description.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>

      {canManage ? (
        <div className="flex flex-wrap items-center gap-3">
          {isEdit ? (
            <>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save product changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() =>
                  void handleSubmit((values) =>
                    submitProduct(values, "save_and_back"),
                  )()
                }
              >
                Save &amp; back to products
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!hasUnsavedChanges || saving}
                onClick={handleResetChanges}
              >
                Reset changes
              </Button>
              {hasUnsavedChanges ? (
                <Badge variant="secondary">Unsaved changes</Badge>
              ) : null}
            </>
          ) : (
            <>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Create & manage variants/images"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() =>
                  void handleSubmit((values) =>
                    submitProduct(values, "add_another"),
                  )()
                }
              >
                Create &amp; add another
              </Button>
              <Link
                href="/admin/products"
                className={buttonVariants({ variant: "outline" })}
              >
                Back to products
              </Link>
            </>
          )}
        </div>
      ) : null}
    </form>
  );
}

export function AdminProductEditorComponent({
  productId,
  permissions,
}: {
  productId?: number;
  permissions: string[];
}) {
  const router = useRouter();
  const canManage = permissions.includes("product:manage");
  const canRead = canManage || permissions.includes("inventory:view");
  const canViewCost = permissions.includes("inventory:cost");
  const canReadCatalog = permissions.includes("catalog:manage");

  const isEdit = typeof productId === "number" && productId > 0;

  const productQuery = useGetAdminProduct(productId ?? 0, {
    enabled: isEdit && canRead,
  });
  const categoriesQuery = useGetCatalogCategories({ enabled: canReadCatalog });
  const brandsQuery = useGetCatalogBrands({ enabled: canReadCatalog });
  const publicCategoriesQuery = useGetPublicCatalogCategories({
    enabled: !canReadCatalog,
  });
  const publicBrandsQuery = useGetPublicCatalogBrands({
    enabled: !canReadCatalog,
  });

  if (!canRead || (!isEdit && !canManage)) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your current role does not have permission to view this admin
            section.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href="/admin"
            className={buttonVariants({ variant: "outline" })}
          >
            ← Back to Overview
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (isEdit && productQuery.isPending) {
    return <AdminProductsSkeleton />;
  }

  if (isEdit && productQuery.isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Unable to load product</h1>
          </CardTitle>
          <CardDescription>
            {productQuery.error.status === 401
              ? "Your admin session has expired. Please sign in again."
              : productQuery.error.status === 403
                ? "You do not have permission to view this product."
                : productQuery.error.detail || "Product could not be loaded."}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex gap-2">
          <Button type="button" onClick={() => productQuery.refetch()}>
            Retry
          </Button>
          <Link
            href="/admin/products"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to products
          </Link>
        </CardContent>
      </Card>
    );
  }

  if (canReadCatalog && (categoriesQuery.isPending || brandsQuery.isPending)) {
    return <AdminProductsSkeleton />;
  }

  const product = isEdit ? productQuery.data : undefined;

  if (!isEdit) {
    return (
      <section className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Add New Product
            </h1>
            <p className="text-sm text-muted-foreground">
              Upload images, set pricing, configure inventory or variants, and publish.
            </p>
          </div>
          <Link
            href="/admin/products"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Back to products
          </Link>
        </div>

        <AdminProductCreateForm
          permissions={permissions}
          categories={categoriesQuery.data?.items ?? []}
          brands={brandsQuery.data?.items ?? []}
          onCreated={(createdId) => router.push(`/admin/products/${createdId}`)}
        />
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {product ? product.name : "New product"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {product
                ? `Product #${product.id} · /${product.slug}`
                : "Create a new catalog product with its initial SKU."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {product && canManage ? (
              <Link
                href="/admin/products/new"
                className={buttonVariants({ size: "sm" })}
              >
                New product
              </Link>
            ) : null}
            <Link
              href="/admin/products"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Back to products
            </Link>
          </div>
        </div>

        {product ? (
          <nav
            aria-label="Product sections"
            className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground"
          >
            <a
              href="#section-details"
              className="transition-colors hover:text-foreground"
            >
              Details
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#section-specifications"
              className="transition-colors hover:text-foreground"
            >
              Specifications
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#section-seo"
              className="transition-colors hover:text-foreground"
            >
              SEO
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#section-variants"
              className="transition-colors hover:text-foreground"
            >
              Variants
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="#section-images"
              className="transition-colors hover:text-foreground"
            >
              Images
            </a>
          </nav>
        ) : null}
      </div>

      <ProductFormInner
        key={product ? `product-${product.id}-${product.updated_at}` : "new-product"}
        product={product}
        categories={
          canReadCatalog
            ? (categoriesQuery.data?.items ?? [])
            : (publicCategoriesQuery.data ?? [])
        }
        brands={
          canReadCatalog
            ? (brandsQuery.data?.items ?? [])
            : (publicBrandsQuery.data?.items ?? [])
        }
        canManage={canManage}
        canViewCost={canViewCost}
        canReadCatalog={canReadCatalog}
      />

      {product ? (
        <>
          <div id="section-variants" className="scroll-mt-20">
            <AdminProductVariantsSection
              product={product}
              permissions={permissions}
            />
          </div>
          <AdminProductImagesSection product={product} canManage={canManage} />
        </>
      ) : null}
    </section>
  );
}
