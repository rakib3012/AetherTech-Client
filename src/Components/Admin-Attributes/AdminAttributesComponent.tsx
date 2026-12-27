"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import {
  useAttributes,
  useCreateAttribute,
  useDeleteAttribute,
  useUpdateAttribute,
} from "@/lib/hooks/api/attributes";
import { useCategories } from "@/lib/hooks/api/categories";
import type {
  AttributeDef,
  AttributeDefCreatePayload,
  Category,
} from "@/lib/types/catalogAdminTypes";
import {
  attributeFormSchema,
  parseAttributeOptions,
  type AttributeFormValues,
} from "@/lib/validation/catalogAdminSchemas";

const ATTRIBUTE_TYPE_ITEMS: Record<AttributeFormValues["type"], string> = {
  text: "Text",
  number: "Number",
  boolean: "Boolean",
  select: "Select",
};

const FILTERABLE_FILTER_ITEMS: Record<"all" | "yes" | "no", string> = {
  all: "All",
  yes: "Filterable only",
  no: "Non-filterable",
};

function getDefaultValues(
  attribute: AttributeDef | null,
  defaultCategoryId: string,
): AttributeFormValues {
  if (!attribute) {
    return {
      category_id: defaultCategoryId,
      key: "",
      label: "",
      type: "text",
      unit: "",
      options: "",
      is_filterable: false,
      sort_order: "0",
    };
  }

  return {
    category_id: String(attribute.category_id),
    key: attribute.key,
    label: attribute.label,
    type: attribute.type,
    unit: attribute.unit ?? "",
    options: attribute.options ? attribute.options.join(", ") : "",
    is_filterable: attribute.is_filterable,
    sort_order: String(attribute.sort_order),
  };
}

function AttributeFormCard({
  editingAttribute,
  defaultCategoryId,
  categories,
  saving,
  onSubmit,
  onCancel,
}: {
  editingAttribute: AttributeDef | null;
  defaultCategoryId: string;
  categories: Category[];
  saving: boolean;
  onSubmit: (values: AttributeFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<AttributeFormValues>({
    resolver: zodResolver(attributeFormSchema),
    defaultValues: getDefaultValues(editingAttribute, defaultCategoryId),
  });

  const selectedCategoryId = useWatch({ control, name: "category_id" }) ?? "";
  const selectedType = useWatch({ control, name: "type" }) ?? "text";
  const categoryItems = categories.map((category) => ({
    value: String(category.id),
    label: category.name,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {editingAttribute
            ? "Edit Attribute Definition"
            : "Create Attribute Definition"}
        </CardTitle>
        <CardDescription>
          Define structured specifications for a category. Leave key blank to
          auto-generate from the label.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="attr-category">Category</Label>
              <Select
                value={selectedCategoryId || null}
                items={categoryItems}
                disabled={saving}
                onValueChange={(value) =>
                  setValue("category_id", value ?? "", {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              >
                <SelectTrigger
                  id="attr-category"
                  aria-invalid={Boolean(errors.category_id)}
                >
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categoryItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category_id?.message ? (
                <p className="text-xs text-destructive">
                  {errors.category_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attr-label">Label</Label>
              <Input
                id="attr-label"
                placeholder="e.g. Refresh Rate"
                disabled={saving}
                {...register("label")}
              />
              {errors.label?.message ? (
                <p className="text-xs text-destructive">
                  {errors.label.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attr-key">Key (optional)</Label>
              <Input
                id="attr-key"
                placeholder="refresh_rate"
                disabled={saving}
                {...register("key")}
              />
              {errors.key?.message ? (
                <p className="text-xs text-destructive">{errors.key.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attr-type">Type</Label>
              <Select
                value={selectedType}
                items={ATTRIBUTE_TYPE_ITEMS}
                disabled={saving}
                onValueChange={(value) => {
                  if (
                    value === "text" ||
                    value === "number" ||
                    value === "boolean" ||
                    value === "select"
                  ) {
                    setValue("type", value, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                }}
              >
                <SelectTrigger id="attr-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Text</SelectItem>
                  <SelectItem value="number">Number</SelectItem>
                  <SelectItem value="boolean">Boolean</SelectItem>
                  <SelectItem value="select">Select</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attr-unit">Unit (optional)</Label>
              <Input
                id="attr-unit"
                placeholder="e.g. Hz, GB, W"
                disabled={saving}
                {...register("unit")}
              />
              {errors.unit?.message ? (
                <p className="text-xs text-destructive">
                  {errors.unit.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="attr-sort-order">Sort Order</Label>
              <Input
                id="attr-sort-order"
                type="text"
                inputMode="numeric"
                disabled={saving}
                {...register("sort_order")}
              />
              {errors.sort_order?.message ? (
                <p className="text-xs text-destructive">
                  {errors.sort_order.message}
                </p>
              ) : null}
            </div>

            {selectedType === "select" ? (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="attr-options">
                  Select Options (comma-separated)
                </Label>
                <Input
                  id="attr-options"
                  placeholder="IPS, VA, OLED"
                  disabled={saving}
                  {...register("options")}
                />
                {errors.options?.message ? (
                  <p className="text-xs text-destructive">
                    {errors.options.message}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <input
              id="attr-is-filterable"
              type="checkbox"
              className="size-4 accent-primary"
              disabled={saving}
              {...register("is_filterable")}
            />
            <Label htmlFor="attr-is-filterable">
              Use as storefront filter
            </Label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Attribute"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function AdminAttributesComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("catalog:manage");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filterableFilter, setFilterableFilter] = useState<
    "all" | "yes" | "no"
  >("all");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editingAttribute, setEditingAttribute] =
    useState<AttributeDef | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const categoriesQuery = useCategories(
    { page: 1, page_size: 100 },
    { enabled: canManage },
  );

  const parsedCategoryId =
    selectedCategoryId !== ""
      ? Number.parseInt(selectedCategoryId, 10)
      : undefined;

  const isFilterableParam =
    filterableFilter === "all" ? undefined : filterableFilter === "yes";

  const attributesQuery = useAttributes(
    {
      page,
      page_size: 20,
      category_id: parsedCategoryId,
      is_filterable: isFilterableParam,
      search: search || undefined,
    },
    { enabled: canManage },
  );

  const createAttribute = useCreateAttribute();
  const updateAttribute = useUpdateAttribute();
  const deleteAttribute = useDeleteAttribute();

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            You do not have permission to manage category attributes.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const categories = categoriesQuery.data?.items ?? [];
  const categoryNameById = new Map(
    categories.map((item) => [item.id, item.name]),
  );
  const categoryFilterItems = [
    { value: "__all__", label: "All categories" },
    ...categories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ];

  const openCreate = () => {
    setEditingAttribute(null);
    setFormOpen(true);
  };

  const openEdit = (attribute: AttributeDef) => {
    setEditingAttribute(attribute);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingAttribute(null);
  };

  const handleFormSubmit = async (values: AttributeFormValues) => {
    const payload: AttributeDefCreatePayload = {
      category_id: Number.parseInt(values.category_id.trim(), 10),
      key: values.key.trim() || null,
      label: values.label.trim(),
      type: values.type,
      unit: values.unit.trim() || null,
      options:
        values.type === "select" ? parseAttributeOptions(values.options) : null,
      is_filterable: values.is_filterable,
      sort_order: Number.parseInt(values.sort_order.trim(), 10),
    };

    try {
      if (editingAttribute) {
        await updateAttribute.mutateAsync({
          attributeId: editingAttribute.id,
          payload,
        });
        toast.success("Attribute updated.");
      } else {
        await createAttribute.mutateAsync(payload);
        toast.success("Attribute created.");
      }
      closeForm();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not save attribute. Please try again.",
      );
    }
  };

  const handleDelete = async (attributeId: number) => {
    try {
      await deleteAttribute.mutateAsync(attributeId);
      setConfirmDeleteId(null);
      toast.success("Attribute deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not delete attribute.",
      );
    }
  };

  const saving = createAttribute.isPending || updateAttribute.isPending;
  const data = attributesQuery.data;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Attributes</h1>
          <p className="text-sm text-muted-foreground">
            Manage category-level product specification fields and filterable
            attributes.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          New Attribute
        </Button>
      </div>

      {formOpen ? (
        <AttributeFormCard
          key={
            editingAttribute
              ? `edit-${editingAttribute.id}`
              : `create-${selectedCategoryId || "none"}`
          }
          editingAttribute={editingAttribute}
          defaultCategoryId={selectedCategoryId}
          categories={categories}
          saving={saving}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
        />
      ) : null}

      <Card>
        <CardContent className="space-y-4 pt-6">
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setSearch(searchInput.trim());
            }}
          >
            <div className="w-56 space-y-1.5">
              <Label htmlFor="attr-category-filter">Category</Label>
              <Select
                value={selectedCategoryId || "__all__"}
                items={categoryFilterItems}
                onValueChange={(value) => {
                  setPage(1);
                  setSelectedCategoryId(
                    !value || value === "__all__" ? "" : value,
                  );
                }}
              >
                <SelectTrigger id="attr-category-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categoryFilterItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-48 flex-1 space-y-1.5">
              <Label htmlFor="attr-search">Search</Label>
              <Input
                id="attr-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by label or key"
              />
            </div>

            <div className="w-40 space-y-1.5">
              <Label htmlFor="attr-filterable-filter">Filterable</Label>
              <Select
                value={filterableFilter}
                items={FILTERABLE_FILTER_ITEMS}
                onValueChange={(value) => {
                  if (value === "all" || value === "yes" || value === "no") {
                    setPage(1);
                    setFilterableFilter(value);
                  }
                }}
              >
                <SelectTrigger id="attr-filterable-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Filterable only</SelectItem>
                  <SelectItem value="no">Non-filterable</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" variant="outline">
              Apply
            </Button>
          </form>

          {attributesQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : attributesQuery.isError ? (
            <div role="alert" className="space-y-2 py-4">
              <p className="text-sm text-destructive">
                {attributesQuery.error.status === 403
                  ? "You do not have permission to view attributes."
                  : attributesQuery.error.status === 401
                    ? "Your admin session has expired. Please sign in again."
                    : "Unable to load attributes right now."}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => attributesQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-medium">No attribute definitions found</p>
              <p className="text-sm text-muted-foreground">
                Select another category or create a new attribute definition.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Label / Key</th>
                    <th className="py-2 pr-4">Category</th>
                    <th className="py-2 pr-4">Type / Unit</th>
                    <th className="py-2 pr-4">Options</th>
                    <th className="py-2 pr-4">Filterable</th>
                    <th className="py-2 pr-4">Sort</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((attr) => (
                    <tr key={attr.id}>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{attr.label}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          {attr.key}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {categoryNameById.get(attr.category_id) ??
                          `#${attr.category_id}`}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant="outline">{attr.type}</Badge>
                        {attr.unit ? (
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({attr.unit})
                          </span>
                        ) : null}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {attr.options && attr.options.length > 0
                          ? attr.options.join(", ")
                          : "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={attr.is_filterable ? "default" : "secondary"}
                        >
                          {attr.is_filterable ? "Yes" : "No"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">{attr.sort_order}</td>
                      <td className="py-3 text-right">
                        {confirmDeleteId === attr.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-destructive">
                              Delete this attribute?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={deleteAttribute.isPending}
                              onClick={() => handleDelete(attr.id)}
                            >
                              Confirm
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => openEdit(attr)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(attr.id)}
                            >
                              Delete
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && totalPages > 1 ? (
            <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">
                Page {page} of {totalPages} ({data.total} total)
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
