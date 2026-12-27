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
  useCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "@/lib/hooks/api/categories";
import type {
  Category,
  CategoryCreatePayload,
} from "@/lib/types/catalogAdminTypes";
import {
  categoryFormSchema,
  type CategoryFormValues,
} from "@/lib/validation/catalogAdminSchemas";

const CATEGORY_STATUS_FILTER_ITEMS: Record<
  "all" | "active" | "inactive",
  string
> = {
  all: "All statuses",
  active: "Active only",
  inactive: "Inactive only",
};

function getDefaultValues(category: Category | null): CategoryFormValues {
  if (!category) {
    return {
      name: "",
      slug: "",
      parent_id: "",
      image_url: "",
      sort_order: "0",
      is_active: true,
    };
  }

  return {
    name: category.name,
    slug: category.slug,
    parent_id: category.parent_id !== null ? String(category.parent_id) : "",
    image_url: category.image_url ?? "",
    sort_order: String(category.sort_order),
    is_active: category.is_active,
  };
}

function CategoryFormCard({
  editingCategory,
  parentOptions,
  saving,
  onSubmit,
  onCancel,
}: {
  editingCategory: Category | null;
  parentOptions: Category[];
  saving: boolean;
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: getDefaultValues(editingCategory),
  });

  const selectedParentId = useWatch({ control, name: "parent_id" }) ?? "";
  const selectableParents = parentOptions.filter(
    (item) => !editingCategory || item.id !== editingCategory.id,
  );
  const parentItems = [
    { value: "__none__", label: "None (top-level category)" },
    ...selectableParents.map((parent) => ({
      value: String(parent.id),
      label: parent.name,
    })),
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {editingCategory ? "Edit Category" : "Create Category"}
        </CardTitle>
        <CardDescription>
          Leave slug blank to auto-generate it from the category name.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="category-name">Name</Label>
              <Input
                id="category-name"
                placeholder="e.g. Gaming Laptops"
                disabled={saving}
                {...register("name")}
              />
              {errors.name?.message ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-slug">Slug (optional)</Label>
              <Input
                id="category-slug"
                placeholder="gaming-laptops"
                disabled={saving}
                {...register("slug")}
              />
              {errors.slug?.message ? (
                <p className="text-xs text-destructive">{errors.slug.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-parent">Parent Category</Label>
              <Select
                value={selectedParentId || "__none__"}
                items={parentItems}
                disabled={saving}
                onValueChange={(value) =>
                  setValue(
                    "parent_id",
                    !value || value === "__none__" ? "" : value,
                    {
                      shouldValidate: true,
                      shouldDirty: true,
                    },
                  )
                }
              >
                <SelectTrigger
                  id="category-parent"
                  aria-invalid={Boolean(errors.parent_id)}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {parentItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.parent_id?.message ? (
                <p className="text-xs text-destructive">
                  {errors.parent_id.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category-sort-order">Sort Order</Label>
              <Input
                id="category-sort-order"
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

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="category-image-url">Image URL (optional)</Label>
              <Input
                id="category-image-url"
                placeholder="https://cdn.example.com/categories/laptops.webp"
                disabled={saving}
                {...register("image_url")}
              />
              {errors.image_url?.message ? (
                <p className="text-xs text-destructive">
                  {errors.image_url.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              id="category-is-active"
              type="checkbox"
              className="size-4 accent-primary"
              disabled={saving}
              {...register("is_active")}
            />
            <Label htmlFor="category-is-active">Active in storefront</Label>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Category"}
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

export function AdminCategoriesComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("catalog:manage");
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const isActiveParam =
    activeFilter === "all" ? undefined : activeFilter === "active";

  const categoriesQuery = useCategories(
    {
      page,
      page_size: 20,
      search: search || undefined,
      is_active: isActiveParam,
    },
    { enabled: canManage },
  );

  const parentCategoriesQuery = useCategories(
    { page: 1, page_size: 100 },
    { enabled: canManage },
  );

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();
  const deleteCategory = useDeleteCategory();

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            You do not have permission to manage catalog categories.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const parentOptions = parentCategoriesQuery.data?.items ?? [];
  const parentNameById = new Map(
    parentOptions.map((item) => [item.id, item.name]),
  );

  const openCreate = () => {
    setEditingCategory(null);
    setFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingCategory(null);
  };

  const handleFormSubmit = async (values: CategoryFormValues) => {
    const payload: CategoryCreatePayload = {
      name: values.name.trim(),
      slug: values.slug.trim() || null,
      parent_id:
        values.parent_id.trim() === ""
          ? null
          : Number.parseInt(values.parent_id.trim(), 10),
      image_url: values.image_url.trim() || null,
      sort_order: Number.parseInt(values.sort_order.trim(), 10),
      is_active: values.is_active,
    };

    try {
      if (editingCategory) {
        await updateCategory.mutateAsync({
          categoryId: editingCategory.id,
          payload,
        });
        toast.success("Category updated.");
      } else {
        await createCategory.mutateAsync(payload);
        toast.success("Category created.");
      }
      closeForm();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not save category. Please try again.",
      );
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await updateCategory.mutateAsync({
        categoryId: category.id,
        payload: { is_active: !category.is_active },
      });
      toast.success("Category status updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not update category status.",
      );
    }
  };

  const handleDelete = async (categoryId: number) => {
    try {
      await deleteCategory.mutateAsync(categoryId);
      setConfirmDeleteId(null);
      toast.success("Category deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not delete category.",
      );
    }
  };

  const saving = createCategory.isPending || updateCategory.isPending;
  const data = categoriesQuery.data;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
          <p className="text-sm text-muted-foreground">
            Manage storefront product categories, hierarchy, and display order.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          New Category
        </Button>
      </div>

      {formOpen ? (
        <CategoryFormCard
          key={editingCategory ? `edit-${editingCategory.id}` : "create"}
          editingCategory={editingCategory}
          parentOptions={parentOptions}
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
            <div className="min-w-52 flex-1 space-y-1.5">
              <Label htmlFor="category-search">Search</Label>
              <Input
                id="category-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by category name or slug"
              />
            </div>

            <div className="w-40 space-y-1.5">
              <Label htmlFor="category-status-filter">Status</Label>
              <Select
                value={activeFilter}
                items={CATEGORY_STATUS_FILTER_ITEMS}
                onValueChange={(value) => {
                  if (
                    value === "all" ||
                    value === "active" ||
                    value === "inactive"
                  ) {
                    setPage(1);
                    setActiveFilter(value);
                  }
                }}
              >
                <SelectTrigger id="category-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="active">Active only</SelectItem>
                  <SelectItem value="inactive">Inactive only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" variant="outline">
              Apply
            </Button>
          </form>

          {categoriesQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : categoriesQuery.isError ? (
            <div role="alert" className="space-y-2 py-4">
              <p className="text-sm text-destructive">
                {categoriesQuery.error.status === 403
                  ? "You do not have permission to view categories."
                  : categoriesQuery.error.status === 401
                    ? "Your admin session has expired. Please sign in again."
                    : "Unable to load categories right now."}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => categoriesQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-medium">No categories found</p>
              <p className="text-sm text-muted-foreground">
                Create your first category or adjust the search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Name / Slug</th>
                    <th className="py-2 pr-4">Parent</th>
                    <th className="py-2 pr-4">Sort</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((category) => (
                    <tr key={category.id}>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{category.name}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          /{category.slug}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {category.parent_id !== null
                          ? (parentNameById.get(category.parent_id) ??
                            `#${category.parent_id}`)
                          : "Top-level"}
                      </td>
                      <td className="py-3 pr-4">{category.sort_order}</td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={category.is_active ? "default" : "secondary"}
                        >
                          {category.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        {confirmDeleteId === category.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-destructive">
                              Delete this category?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={deleteCategory.isPending}
                              onClick={() => handleDelete(category.id)}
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
                              onClick={() => openEdit(category)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={updateCategory.isPending}
                              onClick={() => handleToggleActive(category)}
                            >
                              {category.is_active ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(category.id)}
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
