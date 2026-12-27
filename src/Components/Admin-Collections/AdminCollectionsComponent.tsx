"use client";

import { zodResolver } from "@hookform/resolvers/zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import { Skeleton } from "@/Components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { useGetAdminProducts } from "@/lib/hooks/api/adminProducts";
import {
  useAssignCollectionProducts,
  useCreateCollection,
  useDeleteCollection,
  useGetCollection,
  useGetCollections,
  useUpdateCollection,
} from "@/lib/hooks/api/collections";
import { en } from "@/lib/i18n/en";
import type {
  AdminCollection,
  AdminCollectionCreatePayload,
  AdminCollectionDetail,
  AdminCollectionUpdatePayload,
} from "@/lib/types/collectionTypes";
import {
  adminCollectionFormSchema,
  type AdminCollectionFormValues,
} from "@/lib/validation/adminCollectionSchemas";

const COLLECTION_ACTIVE_FILTER_ITEMS: Record<
  "all" | "active" | "inactive",
  string
> = {
  all: "All statuses",
  active: "Active",
  inactive: "Inactive",
};

const COLLECTION_HOME_FILTER_ITEMS: Record<"all" | "yes" | "no", string> = {
  all: "Homepage: All",
  yes: "Shown on homepage",
  no: "Hidden on homepage",
};

function toDateTimeLocal(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const DHAKA_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});

function formatSchedule(startsAt: string | null, endsAt: string | null): string {
  if (!startsAt && !endsAt) return "Always active";
  const startLabel = startsAt ? DHAKA_FORMATTER.format(new Date(startsAt)) : "Now";
  const endLabel = endsAt ? DHAKA_FORMATTER.format(new Date(endsAt)) : "No end";
  return `${startLabel} → ${endLabel}`;
}

function CollectionFormCard({
  editing,
  onClose,
}: {
  editing: AdminCollection | null;
  onClose: () => void;
}) {
  const createCollection = useCreateCollection();
  const updateCollection = useUpdateCollection();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminCollectionFormValues>({
    resolver: zodResolver(adminCollectionFormSchema),
    defaultValues: editing
      ? {
          name: editing.name,
          slug: editing.slug,
          banner_url: editing.banner_url ?? "",
          description: editing.description ?? "",
          starts_at: toDateTimeLocal(editing.starts_at),
          ends_at: toDateTimeLocal(editing.ends_at),
          is_active: editing.is_active,
          show_on_home: editing.show_on_home,
          home_position: String(editing.home_position),
          seo_title: editing.seo?.title ?? "",
          seo_description: editing.seo?.description ?? "",
        }
      : {
          name: "",
          slug: "",
          banner_url: "",
          description: "",
          starts_at: "",
          ends_at: "",
          is_active: true,
          show_on_home: false,
          home_position: "0",
          seo_title: "",
          seo_description: "",
        },
  });

  const onSubmit = async (values: AdminCollectionFormValues) => {
    const seo =
      values.seo_title.trim() || values.seo_description.trim()
        ? {
            title: values.seo_title.trim() || null,
            description: values.seo_description.trim() || null,
          }
        : null;

    const payloadBase = {
      name: values.name.trim(),
      slug: values.slug.trim() || null,
      banner_url: values.banner_url.trim() || null,
      description: values.description.trim() || null,
      starts_at:
        values.starts_at.trim() === ""
          ? null
          : new Date(values.starts_at).toISOString(),
      ends_at:
        values.ends_at.trim() === ""
          ? null
          : new Date(values.ends_at).toISOString(),
      is_active: values.is_active,
      show_on_home: values.show_on_home,
      home_position: Number.parseInt(values.home_position, 10),
      seo,
    };

    try {
      if (editing) {
        const updatePayload: AdminCollectionUpdatePayload = payloadBase;
        await updateCollection.mutateAsync({
          collectionId: editing.id,
          payload: updatePayload,
        });
        toast.success("Collection updated.");
      } else {
        const createPayload: AdminCollectionCreatePayload = payloadBase;
        await createCollection.mutateAsync(createPayload);
        toast.success("Collection created.");
      }
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to save collection.",
      );
    }
  };

  const saving = createCollection.isPending || updateCollection.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          {editing ? `Edit collection: ${editing.name}` : "Create collection"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="col-name">Name *</Label>
              <Input id="col-name" {...register("name")} />
              {errors.name ? (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-slug">Slug</Label>
              <Input
                id="col-slug"
                placeholder="Auto-generated if left blank"
                {...register("slug")}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="col-banner">Banner URL</Label>
              <Input
                id="col-banner"
                placeholder="https://..."
                {...register("banner_url")}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="col-desc">Description</Label>
              <textarea
                id="col-desc"
                rows={3}
                {...register("description")}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-starts">Starts at</Label>
              <Input
                id="col-starts"
                type="datetime-local"
                {...register("starts_at")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-ends">Ends at</Label>
              <Input id="col-ends" type="datetime-local" {...register("ends_at")} />
              {errors.ends_at ? (
                <p className="text-xs text-destructive">{errors.ends_at.message}</p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-home-pos">Home order</Label>
              <Input
                id="col-home-pos"
                type="number"
                min={0}
                {...register("home_position")}
              />
              {errors.home_position ? (
                <p className="text-xs text-destructive">
                  {errors.home_position.message}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-end gap-6 pb-2">
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register("is_active")} />
                Active
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" {...register("show_on_home")} />
                Show on homepage
              </label>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-seo-title">SEO title</Label>
              <Input id="col-seo-title" {...register("seo_title")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="col-seo-desc">SEO description</Label>
              <Input id="col-seo-desc" {...register("seo_description")} />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editing
                  ? "Save collection"
                  : "Create collection"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

interface AssignedProductRow {
  id: number;
  name: string;
  slug: string;
  price: string;
}

function CollectionProductsEditorInner({
  collection,
  canReadProducts,
  onClose,
}: {
  collection: AdminCollectionDetail;
  canReadProducts: boolean;
  onClose: () => void;
}) {
  const assignProducts = useAssignCollectionProducts();
  const [productSearch, setProductSearch] = useState("");
  const [sortByNewest, setSortByNewest] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<AssignedProductRow[]>(
    () =>
      [...(collection.products ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((p) => ({
          id: p.id,
          name: p.name,
          slug: p.slug,
          price: p.price,
        })),
  );

  const productsQuery = useGetAdminProducts(
    {
      page: 1,
      page_size: 20,
      search: productSearch.trim() || undefined,
    },
    { enabled: canReadProducts },
  );

  const assignedIds = new Set(selectedProducts.map((p) => p.id));

  const addProduct = (product: AssignedProductRow) => {
    if (assignedIds.has(product.id)) return;
    setSelectedProducts((prev) => [...prev, product]);
  };

  const removeProduct = (productId: number) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const moveProduct = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= selectedProducts.length) return;
    setSelectedProducts((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleSave = async () => {
    try {
      await assignProducts.mutateAsync({
        collectionId: collection.id,
        payload: {
          product_ids: selectedProducts.map((p) => p.id),
          sort_by_newest: sortByNewest,
        },
      });
      toast.success("Collection products updated.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to save collection products.",
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div>
          <CardTitle className="text-base">
            Manage products — {collection.name}
          </CardTitle>
          <CardDescription>
            Add products and arrange their display order in this collection.
          </CardDescription>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          Close panel
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                Assigned products ({selectedProducts.length})
              </h3>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={sortByNewest}
                  onChange={(e) => setSortByNewest(e.target.checked)}
                />
                Sort by newest on save
              </label>
            </div>
            {selectedProducts.length === 0 ? (
              <div className="rounded-md border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                No products assigned yet. Add products from the catalog list.
              </div>
            ) : (
              <ul className="space-y-2">
                {selectedProducts.map((product, index) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">
                        {index + 1}. {product.name}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {formatMoney(product.price)} · #{product.id}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={index === 0}
                        onClick={() => moveProduct(index, -1)}
                      >
                        Up
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={index === selectedProducts.length - 1}
                        onClick={() => moveProduct(index, 1)}
                      >
                        Down
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeProduct(product.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <Button
              type="button"
              disabled={assignProducts.isPending}
              onClick={handleSave}
            >
              {assignProducts.isPending ? "Saving..." : "Save product order"}
            </Button>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold">Add products from catalog</h3>
            {!canReadProducts ? (
              <p className="text-xs text-muted-foreground">
                You need product or inventory read permission to browse catalog
                products.
              </p>
            ) : (
              <>
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search catalog products..."
                  aria-label="Search products to assign"
                />
                {productsQuery.isPending ? (
                  <Skeleton className="h-32 w-full" />
                ) : (
                  <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {(productsQuery.data?.items ?? []).map((product) => {
                      const alreadyAdded = assignedIds.has(product.id);
                      return (
                        <li
                          key={product.id}
                          className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2 text-sm"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-medium">
                              {product.name}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatMoney(product.offer_price ?? product.price)} · #
                              {product.id}
                            </div>
                          </div>
                          <Button
                            type="button"
                            size="sm"
                            variant={alreadyAdded ? "secondary" : "outline"}
                            disabled={alreadyAdded}
                            onClick={() =>
                              addProduct({
                                id: product.id,
                                name: product.name,
                                slug: product.slug,
                                price: product.offer_price ?? product.price,
                              })
                            }
                          >
                            {alreadyAdded ? "Added" : "Add"}
                          </Button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function CollectionProductsPanel({
  collectionId,
  canReadProducts,
  onClose,
}: {
  collectionId: number;
  canReadProducts: boolean;
  onClose: () => void;
}) {
  const detailQuery = useGetCollection(collectionId);

  if (detailQuery.isPending) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-40 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between p-6">
          <p className="text-sm text-destructive">
            {detailQuery.error?.detail || "Failed to load collection products."}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <CollectionProductsEditorInner
      key={`${detailQuery.data.id}-${detailQuery.data.updated_at}-${detailQuery.data.product_count}`}
      collection={detailQuery.data}
      canReadProducts={canReadProducts}
      onClose={onClose}
    />
  );
}

export function AdminCollectionsComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("catalog:manage");
  const canReadProducts =
    permissions.includes("product:manage") ||
    permissions.includes("inventory:view");

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [homeFilter, setHomeFilter] = useState<"all" | "yes" | "no">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [managingId, setManagingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const collectionsQuery = useGetCollections(
    {
      page,
      page_size: 20,
      search: search || undefined,
      is_active: activeFilter === "all" ? "all" : activeFilter === "active",
      show_on_home: homeFilter === "all" ? "all" : homeFilter === "yes",
    },
    { enabled: canManage },
  );

  const deleteCollection = useDeleteCollection();

  if (!canManage) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>
            <h1>{en.adminAuth.forbiddenTitle}</h1>
          </CardTitle>
          <CardDescription>{en.adminAuth.forbiddenDescription}</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleDelete = async (collectionId: number) => {
    try {
      await deleteCollection.mutateAsync(collectionId);
      setConfirmDeleteId(null);
      if (managingId === collectionId) {
        setManagingId(null);
      }
      toast.success("Collection deleted.");
    } catch (error) {
      toast.error(
        error instanceof ApiError && error.detail
          ? error.detail
          : "Failed to delete collection.",
      );
    }
  };

  const data = collectionsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Collections</h1>
          <p className="text-sm text-muted-foreground">
            Create curated marketing collections, schedule visibility, and order
            assigned products.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          New collection
        </Button>
      </div>

      {formOpen ? (
        <CollectionFormCard
          key={editing ? `edit-${editing.id}-${editing.updated_at}` : "create"}
          editing={editing}
          onClose={() => {
            setFormOpen(false);
            setEditing(null);
          }}
        />
      ) : null}

      {managingId !== null ? (
        <CollectionProductsPanel
          collectionId={managingId}
          canReadProducts={canReadProducts}
          onClose={() => setManagingId(null)}
        />
      ) : null}

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2 flex gap-2">
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search collections..."
                aria-label="Search collections"
              />
              <Button type="submit" variant="secondary">
                Search
              </Button>
            </div>
            <Select
              value={activeFilter}
              items={COLLECTION_ACTIVE_FILTER_ITEMS}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "active" ||
                  value === "inactive"
                ) {
                  setActiveFilter(value);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger aria-label="Filter by active status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={homeFilter}
              items={COLLECTION_HOME_FILTER_ITEMS}
              onValueChange={(value) => {
                if (value === "all" || value === "yes" || value === "no") {
                  setHomeFilter(value);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger aria-label="Filter by homepage display">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Homepage: All</SelectItem>
                <SelectItem value="yes">Shown on homepage</SelectItem>
                <SelectItem value="no">Hidden on homepage</SelectItem>
              </SelectContent>
            </Select>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Collections list</CardTitle>
          <CardDescription>
            {data
              ? `${data.total} collection${data.total === 1 ? "" : "s"}`
              : "Loading..."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {collectionsQuery.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }, (_, idx) => (
                <Skeleton key={idx} className="h-14 w-full" />
              ))}
            </div>
          ) : collectionsQuery.isError ? (
            <div role="alert" className="space-y-3 rounded-md border border-border p-4">
              <p className="text-sm font-medium text-destructive">
                {collectionsQuery.error.status === 401
                  ? "Your admin session has expired. Please sign in again."
                  : collectionsQuery.error.status === 403
                    ? "You do not have permission to manage collections."
                    : collectionsQuery.error.detail ||
                      "Failed to load collections."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => collectionsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No collections found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2.5 pr-4 font-medium">Collection</th>
                    <th className="py-2.5 pr-4 font-medium">Products</th>
                    <th className="py-2.5 pr-4 font-medium">Schedule</th>
                    <th className="py-2.5 pr-4 font-medium">Homepage</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((col) => (
                    <tr
                      key={col.id}
                      className="border-b border-border/60 align-middle last:border-b-0"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-medium">{col.name}</div>
                        <div className="text-xs text-muted-foreground">
                          /{col.slug}
                        </div>
                      </td>
                      <td className="py-3 pr-4 tabular-nums">
                        {col.product_count}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {formatSchedule(col.starts_at, col.ends_at)}
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        {col.show_on_home ? (
                          <Badge variant="outline">
                            Home #{col.home_position}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">No</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={col.is_active ? "default" : "secondary"}>
                          {col.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setManagingId(col.id)}
                          >
                            Manage products
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setEditing(col);
                              setFormOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          {confirmDeleteId === col.id ? (
                            <>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                disabled={deleteCollection.isPending}
                                onClick={() => handleDelete(col.id)}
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
                              onClick={() => setConfirmDeleteId(col.id)}
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {data && totalPages > 1 ? (
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">
                Page {data.page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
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
