"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { AdminModal } from "@/Components/ui/admin-modal";
import {
  AdminTablePagination,
  AdminTableSummaryBar,
} from "@/Components/ui/admin-table-pagination";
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
import { resolveMediaUrl } from "@/lib/api/media";
import {
  useBrands,
  useCreateBrand,
  useDeleteBrand,
  useUpdateBrand,
} from "@/lib/hooks/api/brands";
import type { Brand, BrandCreatePayload } from "@/lib/types/catalogAdminTypes";
import {
  brandFormSchema,
  type BrandFormValues,
} from "@/lib/validation/catalogAdminSchemas";

const BRAND_STATUS_FILTER_ITEMS: Record<"all" | "active" | "inactive", string> =
  {
    all: "All statuses",
    active: "Active only",
    inactive: "Inactive only",
  };

function BrandLogoThumb({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl: string | null;
}) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveMediaUrl(imageUrl);

  if (!resolved || failed) {
    return (
      <div
        className="flex size-8 items-center justify-center rounded-md border border-dashed border-border bg-muted text-muted-foreground"
        title="No logo"
      >
        <ImageOff className="size-4" aria-hidden="true" />
      </div>
    );
  }

  return (
    <Image
      src={resolved}
      alt={`${name} logo`}
      width={32}
      height={32}
      unoptimized
      onError={() => setFailed(true)}
      className="size-8 rounded-md border border-border bg-background object-contain p-0.5"
    />
  );
}

function getDefaultValues(brand: Brand | null): BrandFormValues {
  if (!brand) {
    return {
      name: "",
      slug: "",
      image_url: "",
      sort_order: "0",
      is_active: true,
    };
  }

  return {
    name: brand.name,
    slug: brand.slug,
    image_url: brand.image_url ?? "",
    sort_order: String(brand.sort_order),
    is_active: brand.is_active,
  };
}

function BrandFormCard({
  editingBrand,
  saving,
  onSubmit,
  onCancel,
}: {
  editingBrand: Brand | null;
  saving: boolean;
  onSubmit: (values: BrandFormValues) => Promise<void>;
  onCancel: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BrandFormValues>({
    resolver: zodResolver(brandFormSchema),
    defaultValues: getDefaultValues(editingBrand),
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="brand-name">Name</Label>
          <Input
            id="brand-name"
            placeholder="e.g. ASUS"
            disabled={saving}
            {...register("name")}
          />
          {errors.name?.message ? (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brand-slug">Slug (optional)</Label>
          <Input
            id="brand-slug"
            placeholder="asus"
            disabled={saving}
            {...register("slug")}
          />
          {errors.slug?.message ? (
            <p className="text-xs text-destructive">{errors.slug.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brand-image-url">Logo URL (optional)</Label>
          <Input
            id="brand-image-url"
            placeholder="https://cdn.example.com/brands/asus.png"
            disabled={saving}
            {...register("image_url")}
          />
          {errors.image_url?.message ? (
            <p className="text-xs text-destructive">
              {errors.image_url.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="brand-sort-order">Sort Order</Label>
          <Input
            id="brand-sort-order"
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
      </div>

      <div className="flex items-center gap-2">
        <input
          id="brand-is-active"
          type="checkbox"
          className="size-4 accent-primary"
          disabled={saving}
          {...register("is_active")}
        />
        <Label htmlFor="brand-is-active">Active in storefront</Label>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Brand"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

export function AdminBrandsComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("catalog:manage");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<
    "all" | "active" | "inactive"
  >("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const isActiveParam =
    activeFilter === "all" ? undefined : activeFilter === "active";

  const brandsQuery = useBrands(
    {
      page,
      page_size: pageSize,
      search: search || undefined,
      is_active: isActiveParam,
    },
    { enabled: canManage },
  );

  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();
  const deleteBrand = useDeleteBrand();

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            You do not have permission to manage catalog brands.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const openCreate = () => {
    setEditingBrand(null);
    setFormOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingBrand(null);
  };

  const handleFormSubmit = async (values: BrandFormValues) => {
    const payload: BrandCreatePayload = {
      name: values.name.trim(),
      slug: values.slug.trim() || null,
      image_url: values.image_url.trim() || null,
      sort_order: Number.parseInt(values.sort_order.trim(), 10),
      is_active: values.is_active,
    };

    try {
      if (editingBrand) {
        await updateBrand.mutateAsync({
          brandId: editingBrand.id,
          payload,
        });
        toast.success("Brand updated.");
      } else {
        await createBrand.mutateAsync(payload);
        toast.success("Brand created.");
      }
      closeForm();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not save brand. Please try again.",
      );
    }
  };

  const handleToggleActive = async (brand: Brand) => {
    try {
      await updateBrand.mutateAsync({
        brandId: brand.id,
        payload: { is_active: !brand.is_active },
      });
      toast.success("Brand status updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not update brand status.",
      );
    }
  };

  const handleDelete = async (brandId: number) => {
    try {
      await deleteBrand.mutateAsync(brandId);
      setConfirmDeleteId(null);
      if (page > 1 && (brandsQuery.data?.items.length ?? 0) <= 1) {
        setPage((current) => Math.max(1, current - 1));
      }
      toast.success("Brand deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Could not delete brand.",
      );
    }
  };

  const saving = createBrand.isPending || updateBrand.isPending;
  const data = brandsQuery.data;
  const totalPages = data
    ? Math.max(1, Math.ceil(data.total / data.page_size))
    : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Brands</h1>
          <p className="text-sm text-muted-foreground">
            Manage product manufacturers, brand logos, and storefront visibility.
          </p>
        </div>
        <Button type="button" onClick={openCreate}>
          New Brand
        </Button>
      </div>

      <AdminModal
        open={formOpen}
        onClose={closeForm}
        title={editingBrand ? "Edit Brand" : "Create Brand"}
        description="Leave slug blank to auto-generate it from the brand name."
      >
        <BrandFormCard
          key={editingBrand ? `edit-${editingBrand.id}` : "create"}
          editingBrand={editingBrand}
          saving={saving}
          onSubmit={handleFormSubmit}
          onCancel={closeForm}
        />
      </AdminModal>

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
              <Label htmlFor="brand-search">Search</Label>
              <Input
                id="brand-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by brand name or slug"
              />
            </div>

            <div className="w-40 space-y-1.5">
              <Label htmlFor="brand-status-filter">Status</Label>
              <Select
                value={activeFilter}
                items={BRAND_STATUS_FILTER_ITEMS}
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
                <SelectTrigger id="brand-status-filter">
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

          {data ? (
            <AdminTableSummaryBar
              total={data.total}
              page={data.page}
              pageSize={pageSize}
              itemLabel="brands"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          ) : null}

          {brandsQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : brandsQuery.isError ? (
            <div role="alert" className="space-y-2 py-4">
              <p className="text-sm text-destructive">
                {brandsQuery.error.status === 403
                  ? "You do not have permission to view brands."
                  : brandsQuery.error.status === 401
                    ? "Your admin session has expired. Please sign in again."
                    : "Unable to load brands right now."}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => brandsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-medium">No brands found</p>
              <p className="text-sm text-muted-foreground">
                Add a brand or adjust your search filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Name / Slug</th>
                    <th className="py-2 pr-4">Logo</th>
                    <th className="py-2 pr-4">Sort</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.items.map((brand) => (
                    <tr key={brand.id}>
                      <td className="py-3 pr-4">
                        <div className="font-medium">{brand.name}</div>
                        <div className="font-mono text-xs text-muted-foreground">
                          /{brand.slug}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <BrandLogoThumb
                          key={brand.image_url ?? "none"}
                          name={brand.name}
                          imageUrl={brand.image_url}
                        />
                      </td>
                      <td className="py-3 pr-4">{brand.sort_order}</td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={brand.is_active ? "default" : "secondary"}
                        >
                          {brand.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        {confirmDeleteId === brand.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-destructive">
                              Delete this brand?
                            </span>
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={deleteBrand.isPending}
                              onClick={() => handleDelete(brand.id)}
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
                              onClick={() => openEdit(brand)}
                            >
                              Edit
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              disabled={updateBrand.isPending}
                              onClick={() => handleToggleActive(brand)}
                            >
                              {brand.is_active ? "Deactivate" : "Activate"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmDeleteId(brand.id)}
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

          {data && data.total > 0 ? (
            <AdminTablePagination
              page={data.page}
              totalPages={totalPages}
              onPageChange={setPage}
              ariaLabel="Brands pagination"
            />
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
