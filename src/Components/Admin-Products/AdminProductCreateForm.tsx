"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Badge } from "@/Components/ui/badge";
import { Button, buttonVariants } from "@/Components/ui/button";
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
  adminProductKeys,
  useCreateAdminProduct,
  useGetCategoryAttributes,
  useUploadProductImage,
} from "@/lib/hooks/api/adminProducts";
import type {
  AdminProductCreatePayload,
  AdminProductVariantCreatePayload,
  CatalogAttributeDef,
  CatalogBrand,
  CatalogCategory,
} from "@/lib/types/adminProductTypes";
import {
  adminProductFormSchema,
  parseOptionPairs,
  type AdminProductFormValues,
} from "@/lib/validation/adminProductSchemas";

const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const DECIMAL_RE = /^\d+(\.\d{1,2})?$/;
const NON_NEG_INT_RE = /^\d+$/;

const BOOLEAN_SPEC_ITEMS: Record<"__none__" | "true" | "false", string> = {
  __none__: "Not set",
  true: "Yes",
  false: "No",
};

type DeliveryRuleValue = "standard" | "free" | "always";

const DELIVERY_RULE_ITEMS: Record<DeliveryRuleValue, string> = {
  standard: "Standard store rate",
  free: "Free delivery",
  always: "Always charge delivery",
};

interface StagedImage {
  id: string;
  file: File;
  previewUrl: string;
}

interface VariantOptionDraft {
  id: string;
  key: string;
  value: string;
}

interface VariantDraftRow {
  id: string;
  sku: string;
  optionPairs: VariantOptionDraft[];
  price: string;
  stock: string;
  low_stock_alert: string;
  track_stock: boolean;
  unit_cost: string;
}

function toSkuToken(raw: string, maxLength: number): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}

function generateSku(
  productName: string,
  optionValues: string[] = [],
  existingSkus?: Set<string>,
): string {
  const nameTokens = productName
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3);
  const namePart = nameTokens.join("-").slice(0, 36).replace(/-+$/g, "");
  const optionParts = optionValues
    .map((val) => toSkuToken(val, 16))
    .filter(Boolean);

  let base = [namePart, ...optionParts].filter(Boolean).join("-");
  if (!base) {
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
    base = `AT-SKU-${suffix}`;
  }
  base = base.slice(0, 74).replace(/-+$/g, "");

  if (!existingSkus || !existingSkus.has(base.toLowerCase())) {
    return base;
  }

  for (let counter = 2; counter <= 99; counter += 1) {
    const candidate = `${base}-${counter}`;
    if (!existingSkus.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return `${base}-${Date.now().toString().slice(-4)}`;
}

function buildDefaultFormValues(): AdminProductFormValues {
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

function createEmptyVariantRow(id: string, defaultPrice = ""): VariantDraftRow {
  return {
    id,
    sku: "",
    optionPairs: [{ id: `${id}-opt-1`, key: "", value: "" }],
    price: defaultPrice,
    stock: "0",
    low_stock_alert: "3",
    track_stock: true,
    unit_cost: "",
  };
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

export interface AdminProductCreateFormProps {
  permissions: string[];
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  onCreated: (productId: number) => void;
  onCancel?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
  inModal?: boolean;
}

export function AdminProductCreateForm({
  permissions,
  categories,
  brands,
  onCreated,
  onCancel,
  onDirtyChange,
  inModal = false,
}: AdminProductCreateFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const canManage = permissions.includes("product:manage");
  const canViewCost = permissions.includes("inventory:cost");
  const canReadCatalog = permissions.includes("catalog:manage");

  const createProduct = useCreateAdminProduct();
  const uploadImage = useUploadProductImage();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stagedRef = useRef<StagedImage[]>([]);
  const nextImageIdRef = useRef(0);
  const nextVariantIdRef = useRef(1);
  const nextOptionIdRef = useRef(1);

  const [stagedImages, setStagedImages] = useState<StagedImage[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [specValues, setSpecValues] = useState<
    Record<string, string | boolean>
  >({});
  const [variantRows, setVariantRows] = useState<VariantDraftRow[]>(() => [
    createEmptyVariantRow("variant-1"),
  ]);
  const [skuError, setSkuError] = useState<string | null>(null);
  const [variantError, setVariantError] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<string | null>(null);

  const {
    register,
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<AdminProductFormValues>({
    resolver: zodResolver(adminProductFormSchema),
    defaultValues: buildDefaultFormValues(),
  });

  const hasUnsavedData =
    isDirty ||
    stagedImages.length > 0 ||
    Object.values(specValues).some((v) =>
      typeof v === "boolean" ? true : v.trim() !== "",
    ) ||
    variantRows.length > 1 ||
    variantRows.some(
      (r) =>
        r.sku.trim() !== "" ||
        r.optionPairs.some(
          (pair) => pair.key.trim() !== "" || pair.value.trim() !== "",
        ) ||
        r.price.trim() !== "" ||
        r.stock.trim() !== "0" ||
        r.low_stock_alert.trim() !== "3" ||
        !r.track_stock ||
        r.unit_cost.trim() !== "",
    );

  useEffect(() => {
    onDirtyChange?.(hasUnsavedData);
  }, [hasUnsavedData, onDirtyChange]);

  const watchedName = useWatch({ control, name: "name" }) ?? "";
  const watchedCategoryId = useWatch({ control, name: "category_id" }) ?? "";
  const watchedBrandId = useWatch({ control, name: "brand_id" }) ?? "";
  const watchedProductType =
    useWatch({ control, name: "product_type" }) ?? "single";
  const watchedBasePrice = useWatch({ control, name: "price" }) ?? "";
  const watchedFreeDelivery =
    useWatch({ control, name: "free_delivery" }) ?? false;
  const watchedAlwaysChargeDelivery =
    useWatch({ control, name: "always_charge_delivery" }) ?? false;

  const deliveryRule: DeliveryRuleValue = watchedFreeDelivery
    ? "free"
    : watchedAlwaysChargeDelivery
      ? "always"
      : "standard";

  const handleDeliveryRuleChange = (value: string | null) => {
    if (value === "free") {
      setValue("free_delivery", true, { shouldValidate: true, shouldDirty: true });
      setValue("always_charge_delivery", false, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else if (value === "always") {
      setValue("free_delivery", false, { shouldValidate: true, shouldDirty: true });
      setValue("always_charge_delivery", true, {
        shouldValidate: true,
        shouldDirty: true,
      });
    } else {
      setValue("free_delivery", false, { shouldValidate: true, shouldDirty: true });
      setValue("always_charge_delivery", false, {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  };

  const parsedCategoryId = /^\d+$/.test(watchedCategoryId)
    ? Number.parseInt(watchedCategoryId, 10)
    : 0;

  const attributesQuery = useGetCategoryAttributes(parsedCategoryId, {
    enabled: canReadCatalog && parsedCategoryId > 0,
  });
  const attributeDefs = attributesQuery.data?.items ?? [];

  useEffect(() => {
    stagedRef.current = stagedImages;
  }, [stagedImages]);

  useEffect(() => {
    return () => {
      for (const item of stagedRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const isSubmitting = submitStatus !== null;

  const categoryItems = categories.map((cat) => ({
    value: String(cat.id),
    label: cat.name,
  }));

  const brandItems = [
    { value: "__none__", label: "No brand" },
    ...brands.map((brand) => ({
      value: String(brand.id),
      label: brand.name,
    })),
  ];

  const revokeAllStagedImages = () => {
    for (const item of stagedImages) {
      URL.revokeObjectURL(item.previewUrl);
    }
    setStagedImages([]);
  };

  const resetAllState = () => {
    revokeAllStagedImages();
    reset(buildDefaultFormValues());
    setSpecValues({});
    setVariantRows([createEmptyVariantRow("variant-1")]);
    setSkuError(null);
    setVariantError(null);
  };

  const stageFiles = (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const staged: StagedImage[] = [];
    const rejected: string[] = [];

    for (const file of incoming) {
      if (file.type && !ACCEPTED_MIME_TYPES.has(file.type)) {
        rejected.push(`${file.name} (unsupported format)`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        rejected.push(`${file.name} (exceeds 5MB)`);
        continue;
      }
      nextImageIdRef.current += 1;
      staged.push({
        id: `staged-${nextImageIdRef.current}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (rejected.length > 0) {
      toast.error(`Skipped: ${rejected.join(", ")}`);
    }

    if (staged.length > 0) {
      setStagedImages((prev) => [...prev, ...staged]);
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      stageFiles(event.target.files);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (!canManage || isSubmitting) return;
    if (event.dataTransfer.files) {
      stageFiles(event.dataTransfer.files);
    }
  };

  const handleRemoveImage = (id: string) => {
    setStagedImages((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= stagedImages.length) return;
    setStagedImages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const handleAddVariantRow = () => {
    nextVariantIdRef.current += 1;
    setVariantRows((prev) => [
      ...prev,
      createEmptyVariantRow(
        `variant-${nextVariantIdRef.current}`,
        watchedBasePrice.trim(),
      ),
    ]);
    setVariantError(null);
  };

  const handleUpdateVariantRow = <K extends keyof VariantDraftRow>(
    id: string,
    field: K,
    value: VariantDraftRow[K],
  ) => {
    setVariantRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setVariantError(null);
  };

  const handleRemoveVariantRow = (id: string) => {
    setVariantRows((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((row) => row.id !== id);
    });
    setVariantError(null);
  };

  const handleAddVariantOption = (variantId: string) => {
    nextOptionIdRef.current += 1;
    const optionId = `${variantId}-opt-${nextOptionIdRef.current}`;
    setVariantRows((prev) =>
      prev.map((row) =>
        row.id === variantId
          ? {
              ...row,
              optionPairs: [
                ...row.optionPairs,
                { id: optionId, key: "", value: "" },
              ],
            }
          : row,
      ),
    );
    setVariantError(null);
  };

  const handleUpdateVariantOption = (
    variantId: string,
    optionId: string,
    field: "key" | "value",
    value: string,
  ) => {
    setVariantRows((prev) =>
      prev.map((row) =>
        row.id === variantId
          ? {
              ...row,
              optionPairs: row.optionPairs.map((pair) =>
                pair.id === optionId ? { ...pair, [field]: value } : pair,
              ),
            }
          : row,
      ),
    );
    setVariantError(null);
  };

  const handleRemoveVariantOption = (variantId: string, optionId: string) => {
    setVariantRows((prev) =>
      prev.map((row) => {
        if (row.id !== variantId) return row;
        const remaining = row.optionPairs.filter((pair) => pair.id !== optionId);
        return {
          ...row,
          optionPairs:
            remaining.length > 0
              ? remaining
              : [{ id: `${variantId}-opt-reset`, key: "", value: "" }],
        };
      }),
    );
    setVariantError(null);
  };

  const handleAutoGenerateSingleSku = () => {
    setValue("initial_sku", generateSku(watchedName), {
      shouldValidate: true,
      shouldDirty: true,
    });
    setSkuError(null);
  };

  const handleAutoGenerateVariantSku = (variantId: string) => {
    const targetRow = variantRows.find((row) => row.id === variantId);
    if (!targetRow) return;
    const otherSkus = new Set(
      variantRows
        .filter((row) => row.id !== variantId && row.sku.trim() !== "")
        .map((row) => row.sku.trim().toLowerCase()),
    );
    const optionValues = targetRow.optionPairs
      .map((pair) => pair.value.trim())
      .filter(Boolean);
    const nextSku = generateSku(watchedName, optionValues, otherSkus);
    handleUpdateVariantRow(variantId, "sku", nextSku);
  };

  const buildVariantsPayload = (
    values: AdminProductFormValues,
  ): AdminProductVariantCreatePayload[] | null => {
    if (values.product_type === "single") {
      setVariantError(null);
      if (values.initial_sku.trim() === "") {
        setSkuError("SKU is required.");
        return null;
      }
      setSkuError(null);
      return [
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
      ];
    }

    setSkuError(null);
    if (variantRows.length === 0) {
      setVariantError("Add at least one variant for a variable product.");
      return null;
    }

    const seenSkus = new Set<string>();
    const variants: AdminProductVariantCreatePayload[] = [];

    for (let i = 0; i < variantRows.length; i += 1) {
      const row = variantRows[i];
      const rowLabel = `Variant #${i + 1}`;
      const sku = row.sku.trim();
      const price = row.price.trim() || values.price.trim();
      const stock = row.stock.trim() || "0";
      const lowStockAlert = row.low_stock_alert.trim() || "3";
      const unitCost = row.unit_cost.trim();

      if (!sku) {
        setVariantError(`${rowLabel}: SKU is required.`);
        return null;
      }
      if (sku.length > 80) {
        setVariantError(`${rowLabel}: SKU must be 80 characters or fewer.`);
        return null;
      }
      const normalizedSku = sku.toLowerCase();
      if (seenSkus.has(normalizedSku)) {
        setVariantError(`${rowLabel}: Duplicate SKU "${sku}".`);
        return null;
      }
      seenSkus.add(normalizedSku);

      if (!DECIMAL_RE.test(price)) {
        setVariantError(
          `${rowLabel}: Enter a valid non-negative price (up to 2 decimal places).`,
        );
        return null;
      }
      if (!NON_NEG_INT_RE.test(stock)) {
        setVariantError(
          `${rowLabel}: Initial stock must be a whole number of 0 or greater.`,
        );
        return null;
      }
      if (!NON_NEG_INT_RE.test(lowStockAlert)) {
        setVariantError(
          `${rowLabel}: Low-stock alert must be a whole number of 0 or greater.`,
        );
        return null;
      }
      if (canViewCost && unitCost !== "" && !DECIMAL_RE.test(unitCost)) {
        setVariantError(
          `${rowLabel}: Enter a valid non-negative unit cost (up to 2 decimal places).`,
        );
        return null;
      }

      const parsedOptions = parseOptionPairs(row.optionPairs);
      if (!parsedOptions.ok) {
        setVariantError(`${rowLabel}: ${parsedOptions.error}`);
        return null;
      }

      variants.push({
        sku,
        options: parsedOptions.options,
        price,
        stock: Number.parseInt(stock, 10),
        track_stock: row.track_stock,
        low_stock_alert: Number.parseInt(lowStockAlert, 10),
        is_active: true,
        ...(canViewCost && unitCost !== "" ? { unit_cost: unitCost } : {}),
      });
    }

    setVariantError(null);
    return variants;
  };

  const onSubmit = async (values: AdminProductFormValues) => {
    if (!canManage || isSubmitting) return;

    const variantsPayload = buildVariantsPayload(values);
    if (!variantsPayload) return;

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
        : {};

    const createPayload: AdminProductCreatePayload = {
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
      variants: variantsPayload,
    };

    const imagesToUpload = [...stagedImages];

    try {
      setSubmitStatus("Creating product...");
      const created = await createProduct.mutateAsync(createPayload);

      let failedImageCount = 0;
      for (let i = 0; i < imagesToUpload.length; i += 1) {
        setSubmitStatus(
          `Uploading image ${i + 1} of ${imagesToUpload.length}...`,
        );
        try {
          await uploadImage.mutateAsync({
            productId: created.id,
            file: imagesToUpload[i].file,
          });
        } catch {
          failedImageCount += 1;
        }
      }

      await queryClient.invalidateQueries({ queryKey: adminProductKeys.all });
      resetAllState();

      if (failedImageCount > 0) {
        toast.warning(
          "Product created, but some images failed to upload. You can retry on the product page.",
        );
        router.push(`/admin/products/${created.id}`);
        return;
      }

      toast.success("Product created successfully.");
      onCreated(created.id);
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to create product.",
      );
    } finally {
      setSubmitStatus(null);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      noValidate
    >
      {/* 1. Product Images */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Product Images</h2>
            <p className="text-xs text-muted-foreground">
              The first image is used as the primary product thumbnail.
            </p>
          </div>
          {stagedImages.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
              onClick={revokeAllStagedImages}
            >
              Clear all ({stagedImages.length})
            </Button>
          ) : null}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          aria-label="Upload product images"
          className="hidden"
          onChange={handleFileChange}
        />

        <div
          role="button"
          tabIndex={isSubmitting ? -1 : 0}
          aria-label="Click to upload or drag and drop product images"
          onClick={() => {
            if (!isSubmitting) fileInputRef.current?.click();
          }}
          onKeyDown={(event) => {
            if (
              !isSubmitting &&
              (event.key === "Enter" || event.key === " ")
            ) {
              event.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            if (!isSubmitting) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/20 hover:border-primary/50 hover:bg-muted/40"
          } ${isSubmitting ? "pointer-events-none opacity-60" : ""}`}
        >
          <UploadCloud
            className="size-6 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="text-sm font-medium">
            Click to upload or drag &amp; drop images
          </p>
          <p className="text-xs text-muted-foreground">
            JPG, PNG, WebP · Auto 1:1 square &amp; WebP compressed
          </p>
        </div>

        {stagedImages.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {stagedImages.map((item, index) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-border bg-card p-2"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-md bg-muted">
                  <Image
                    src={item.previewUrl}
                    alt={item.file.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  {index === 0 ? (
                    <Badge className="absolute left-1.5 top-1.5 px-1.5 py-0 text-[10px]">
                      Primary
                    </Badge>
                  ) : null}
                </div>
                <div className="min-w-0 text-xs">
                  <p className="truncate font-medium" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <p className="text-muted-foreground">
                    {formatFileSize(item.file.size)}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      aria-label={`Move ${item.file.name} left`}
                      disabled={index === 0 || isSubmitting}
                      onClick={() => handleMoveImage(index, -1)}
                    >
                      <ChevronLeft className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      aria-label={`Move ${item.file.name} right`}
                      disabled={
                        index === stagedImages.length - 1 || isSubmitting
                      }
                      onClick={() => handleMoveImage(index, 1)}
                    >
                      <ChevronRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Remove ${item.file.name}`}
                    disabled={isSubmitting}
                    onClick={() => handleRemoveImage(item.id)}
                  >
                    <X className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>

      {/* 2. Core Product Details */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">Core Product Details</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="create-prod-name">Product Name *</Label>
            <Input
              id="create-prod-name"
              placeholder="e.g. Samsung 990 Pro 1TB NVMe SSD"
              disabled={isSubmitting}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-prod-price">Base Price (BDT) *</Label>
            <Input
              id="create-prod-price"
              inputMode="decimal"
              placeholder="0.00"
              disabled={isSubmitting}
              {...register("price")}
            />
            {errors.price ? (
              <p className="text-xs text-destructive">{errors.price.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-prod-offer-price">Offer Price (BDT)</Label>
            <Input
              id="create-prod-offer-price"
              inputMode="decimal"
              placeholder="Optional"
              disabled={isSubmitting}
              {...register("offer_price")}
            />
            {errors.offer_price ? (
              <p className="text-xs text-destructive">
                {errors.offer_price.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-prod-category">Category *</Label>
            <Select
              value={watchedCategoryId || null}
              items={categoryItems}
              disabled={isSubmitting}
              onValueChange={(value) => {
                setValue("category_id", value ?? "", {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setSpecValues({});
              }}
            >
              <SelectTrigger
                id="create-prod-category"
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
            <Label htmlFor="create-prod-brand">Brand</Label>
            <Select
              value={watchedBrandId || "__none__"}
              items={brandItems}
              disabled={isSubmitting}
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
              <SelectTrigger id="create-prod-brand">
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
        </div>

        <div className="grid gap-4 border-t border-border pt-3 sm:grid-cols-2 sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="create-delivery-rule">Delivery charge rule</Label>
            <Select
              value={deliveryRule}
              items={DELIVERY_RULE_ITEMS}
              disabled={isSubmitting}
              onValueChange={handleDeliveryRuleChange}
            >
              <SelectTrigger id="create-delivery-rule">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="standard">Standard store rate</SelectItem>
                <SelectItem value="free">Free delivery</SelectItem>
                <SelectItem value="always">Always charge delivery</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2.5 pb-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={isSubmitting}
                {...register("is_active")}
              />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={isSubmitting}
                {...register("always_reserve")}
              />
              Always reserve stock
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                disabled={isSubmitting}
                {...register("best_selling_pin")}
              />
              Pin as best selling
            </label>
          </div>
        </div>
        {errors.free_delivery ? (
          <p className="text-xs text-destructive">
            {errors.free_delivery.message}
          </p>
        ) : null}
      </section>

      {/* 3. Product Type Toggle + Inventory / Variants */}
      <section className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">Product Type</h2>
            <p className="text-xs text-muted-foreground">
              Choose single SKU or multiple configurable variants.
            </p>
          </div>
          <div
            role="group"
            aria-label="Product type"
            className="inline-flex rounded-lg border border-border bg-muted p-0.5"
          >
            <button
              type="button"
              disabled={isSubmitting}
              aria-pressed={watchedProductType === "single"}
              onClick={() => {
                setValue("product_type", "single", {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setVariantError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                watchedProductType === "single"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Single Product
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              aria-pressed={watchedProductType === "variable"}
              onClick={() => {
                setValue("product_type", "variable", {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                setSkuError(null);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                watchedProductType === "variable"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Variable
            </button>
          </div>
        </div>

        {watchedProductType === "single" ? (
          <div className="space-y-4 rounded-md border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Inventory &amp; Stock
              </h3>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  disabled={isSubmitting}
                  {...register("initial_track_stock")}
                />
                Track Stock
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="create-init-sku">SKU *</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={isSubmitting}
                    onClick={handleAutoGenerateSingleSku}
                  >
                    Auto-generate
                  </Button>
                </div>
                <Input
                  id="create-init-sku"
                  placeholder="e.g. SAM-990P-1TB"
                  disabled={isSubmitting}
                  {...register("initial_sku")}
                />
                {skuError ? (
                  <p className="text-xs text-destructive">{skuError}</p>
                ) : errors.initial_sku ? (
                  <p className="text-xs text-destructive">
                    {errors.initial_sku.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-init-stock">Initial Stock Qty</Label>
                <Input
                  id="create-init-stock"
                  type="number"
                  min={0}
                  disabled={isSubmitting}
                  {...register("initial_stock")}
                />
                {errors.initial_stock ? (
                  <p className="text-xs text-destructive">
                    {errors.initial_stock.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-init-alert">Low Stock Alert</Label>
                <Input
                  id="create-init-alert"
                  type="number"
                  min={0}
                  disabled={isSubmitting}
                  {...register("initial_low_stock_alert")}
                />
                {errors.initial_low_stock_alert ? (
                  <p className="text-xs text-destructive">
                    {errors.initial_low_stock_alert.message}
                  </p>
                ) : null}
              </div>

              {canViewCost ? (
                <div className="space-y-1.5">
                  <Label htmlFor="create-init-cost">Unit Cost (BDT)</Label>
                  <Input
                    id="create-init-cost"
                    inputMode="decimal"
                    placeholder="Optional"
                    disabled={isSubmitting}
                    {...register("initial_unit_cost")}
                  />
                  {errors.initial_unit_cost ? (
                    <p className="text-xs text-destructive">
                      {errors.initial_unit_cost.message}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded-md border border-border bg-muted/20 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Variants ({variantRows.length})
                </h3>
                <p className="text-xs text-muted-foreground">
                  Add option pairs (e.g. Color: Black, RAM: 12GB) for each
                  variant.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={handleAddVariantRow}
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add Variant
              </Button>
            </div>

            {variantError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {variantError}
              </p>
            ) : null}

            <div className="space-y-3">
              {variantRows.map((row, idx) => (
                <div
                  key={row.id}
                  className="space-y-3 rounded-lg border border-border bg-background p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Variant #{idx + 1}
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs">
                        <input
                          type="checkbox"
                          checked={row.track_stock}
                          disabled={isSubmitting}
                          onChange={(e) =>
                            handleUpdateVariantRow(
                              row.id,
                              "track_stock",
                              e.target.checked,
                            )
                          }
                        />
                        Track Stock
                      </label>
                      {variantRows.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label={`Remove variant ${idx + 1}`}
                          disabled={isSubmitting}
                          onClick={() => handleRemoveVariantRow(row.id)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor={`var-sku-${row.id}`} className="text-xs">
                          SKU *
                        </Label>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          disabled={isSubmitting}
                          onClick={() => handleAutoGenerateVariantSku(row.id)}
                        >
                          Auto-generate
                        </Button>
                      </div>
                      <Input
                        id={`var-sku-${row.id}`}
                        value={row.sku}
                        placeholder="e.g. PHONE-12-BLK"
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleUpdateVariantRow(row.id, "sku", e.target.value)
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor={`var-price-${row.id}`}
                        className="text-xs"
                      >
                        Price (BDT) *
                      </Label>
                      <Input
                        id={`var-price-${row.id}`}
                        inputMode="decimal"
                        value={row.price}
                        placeholder={watchedBasePrice || "0.00"}
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleUpdateVariantRow(
                            row.id,
                            "price",
                            e.target.value,
                          )
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor={`var-stock-${row.id}`}
                        className="text-xs"
                      >
                        Initial Stock Qty
                      </Label>
                      <Input
                        id={`var-stock-${row.id}`}
                        type="number"
                        min={0}
                        value={row.stock}
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleUpdateVariantRow(
                            row.id,
                            "stock",
                            e.target.value,
                          )
                        }
                      />
                    </div>

                    <div className="space-y-1">
                      <Label
                        htmlFor={`var-alert-${row.id}`}
                        className="text-xs"
                      >
                        Low Stock Alert
                      </Label>
                      <Input
                        id={`var-alert-${row.id}`}
                        type="number"
                        min={0}
                        value={row.low_stock_alert}
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleUpdateVariantRow(
                            row.id,
                            "low_stock_alert",
                            e.target.value,
                          )
                        }
                      />
                    </div>

                    {canViewCost ? (
                      <div className="space-y-1">
                        <Label
                          htmlFor={`var-cost-${row.id}`}
                          className="text-xs"
                        >
                          Unit Cost (BDT)
                        </Label>
                        <Input
                          id={`var-cost-${row.id}`}
                          inputMode="decimal"
                          value={row.unit_cost}
                          placeholder="Optional"
                          disabled={isSubmitting}
                          onChange={(e) =>
                            handleUpdateVariantRow(
                              row.id,
                              "unit_cost",
                              e.target.value,
                            )
                          }
                        />
                      </div>
                    ) : null}
                  </div>

                  <div className="space-y-2 border-t border-border/60 pt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Variant Options
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        disabled={isSubmitting}
                        onClick={() => handleAddVariantOption(row.id)}
                      >
                        <Plus className="size-3" aria-hidden="true" />
                        Add option
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {row.optionPairs.map((pair, pairIndex) => (
                        <div
                          key={pair.id}
                          className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-2"
                        >
                          <Input
                            aria-label={`Variant ${idx + 1} option ${pairIndex + 1} name`}
                            value={pair.key}
                            placeholder="Option name (e.g. Color)"
                            disabled={isSubmitting}
                            onChange={(e) =>
                              handleUpdateVariantOption(
                                row.id,
                                pair.id,
                                "key",
                                e.target.value,
                              )
                            }
                          />
                          <Input
                            aria-label={`Variant ${idx + 1} option ${pairIndex + 1} value`}
                            value={pair.value}
                            placeholder="Option value (e.g. Black)"
                            disabled={isSubmitting}
                            onChange={(e) =>
                              handleUpdateVariantOption(
                                row.id,
                                pair.id,
                                "value",
                                e.target.value,
                              )
                            }
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Remove option ${pairIndex + 1} from variant ${idx + 1}`}
                            disabled={
                              isSubmitting ||
                              (row.optionPairs.length === 1 &&
                                pair.key === "" &&
                                pair.value === "")
                            }
                            onClick={() =>
                              handleRemoveVariantOption(row.id, pair.id)
                            }
                          >
                            <X className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 4. Collapsible Extra Details */}
      <div className="space-y-3">
        <details className="group rounded-lg border border-border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
            <span>Descriptions</span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="space-y-4 border-t border-border p-4">
            <div className="space-y-1.5">
              <Label htmlFor="create-short-desc">Short description</Label>
              <textarea
                id="create-short-desc"
                rows={2}
                disabled={isSubmitting}
                {...register("short_description")}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-full-desc">Full description</Label>
              <textarea
                id="create-full-desc"
                rows={4}
                disabled={isSubmitting}
                {...register("description")}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>
        </details>

        <details className="group rounded-lg border border-border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
            <span className="flex items-center gap-2">
              Category Specifications
              {attributeDefs.length > 0 ? (
                <Badge variant="secondary" className="text-xs">
                  {attributeDefs.length}
                </Badge>
              ) : null}
            </span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="border-t border-border p-4">
            {parsedCategoryId <= 0 ? (
              <p className="text-sm text-muted-foreground">
                Select a category above to load its attribute definitions.
              </p>
            ) : attributesQuery.isPending ? (
              <p className="text-sm text-muted-foreground">
                Loading specifications...
              </p>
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
                        <Label htmlFor={`create-spec-${attr.key}`}>
                          {labelText}
                        </Label>
                        <Select
                          value={selectVal}
                          items={BOOLEAN_SPEC_ITEMS}
                          disabled={isSubmitting}
                          onValueChange={(value) =>
                            setSpecValues((prev) => ({
                              ...prev,
                              [attr.key]:
                                !value || value === "__none__" ? "" : value,
                            }))
                          }
                        >
                          <SelectTrigger id={`create-spec-${attr.key}`}>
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

                  if (
                    attr.type === "select" &&
                    attr.options &&
                    attr.options.length > 0
                  ) {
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
                        <Label htmlFor={`create-spec-${attr.key}`}>
                          {labelText}
                        </Label>
                        <Select
                          value={selectedOption}
                          items={selectSpecItems}
                          disabled={isSubmitting}
                          onValueChange={(value) =>
                            setSpecValues((prev) => ({
                              ...prev,
                              [attr.key]:
                                !value || value === "__none__" ? "" : value,
                            }))
                          }
                        >
                          <SelectTrigger id={`create-spec-${attr.key}`}>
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
                      <Label htmlFor={`create-spec-${attr.key}`}>
                        {labelText}
                      </Label>
                      <Input
                        id={`create-spec-${attr.key}`}
                        type={attr.type === "number" ? "number" : "text"}
                        step={attr.type === "number" ? "any" : undefined}
                        disabled={isSubmitting}
                        value={
                          typeof currentValue === "string" ? currentValue : ""
                        }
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
          </div>
        </details>

        <details className="group rounded-lg border border-border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
            <span>Warranty &amp; Delivery Override</span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="create-warranty-type">Warranty type</Label>
              <Input
                id="create-warranty-type"
                placeholder="e.g. Official, Brand"
                disabled={isSubmitting}
                {...register("warranty_type")}
              />
              {errors.warranty_type ? (
                <p className="text-xs text-destructive">
                  {errors.warranty_type.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-warranty-months">Warranty months</Label>
              <Input
                id="create-warranty-months"
                type="number"
                min={0}
                disabled={isSubmitting}
                {...register("warranty_months")}
              />
              {errors.warranty_months ? (
                <p className="text-xs text-destructive">
                  {errors.warranty_months.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-delivery-charge">
                Delivery charge override (BDT)
              </Label>
              <Input
                id="create-delivery-charge"
                inputMode="decimal"
                placeholder="Default zone rate"
                disabled={isSubmitting}
                {...register("delivery_charge")}
              />
              {errors.delivery_charge ? (
                <p className="text-xs text-destructive">
                  {errors.delivery_charge.message}
                </p>
              ) : null}
            </div>
          </div>
        </details>

        <details className="group rounded-lg border border-border bg-card">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold">
            <span>SEO Metadata</span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-4 border-t border-border p-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="create-prod-slug">Page URL (Slug)</Label>
              <Input
                id="create-prod-slug"
                placeholder="Auto-generated from product name if blank"
                disabled={isSubmitting}
                {...register("slug")}
              />
              {errors.slug ? (
                <p className="text-xs text-destructive">{errors.slug.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-seo-title">SEO title</Label>
              <Input
                id="create-seo-title"
                disabled={isSubmitting}
                {...register("seo_title")}
              />
              {errors.seo_title ? (
                <p className="text-xs text-destructive">
                  {errors.seo_title.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-seo-desc">SEO description</Label>
              <Input
                id="create-seo-desc"
                disabled={isSubmitting}
                {...register("seo_description")}
              />
              {errors.seo_description ? (
                <p className="text-xs text-destructive">
                  {errors.seo_description.message}
                </p>
              ) : null}
            </div>
          </div>
        </details>
      </div>

      {/* 5. Submit Footer */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-4">
        {onCancel ? (
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Cancel
          </Button>
        ) : !inModal ? (
          <Link
            href="/admin/products"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to products
          </Link>
        ) : null}
        <Button type="submit" disabled={isSubmitting || !canManage}>
          {submitStatus ?? "Create Product"}
        </Button>
      </div>
    </form>
  );
}
