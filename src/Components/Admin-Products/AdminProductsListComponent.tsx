"use client";

import { ImageOff, Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { AdminProductCreateForm } from "@/Components/Admin-Products/AdminProductCreateForm";
import { formatMoney } from "@/Components/StorefrontComponents/formatMoney";
import {
  AdminTablePagination,
  AdminTableSummaryBar,
} from "@/Components/ui/admin-table-pagination";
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
  useDeleteAdminProduct,
  useGetAdminProducts,
  useGetCatalogBrands,
  useGetCatalogCategories,
  useGetPublicCatalogBrands,
  useGetPublicCatalogCategories,
} from "@/lib/hooks/api/adminProducts";

const PRODUCT_ACTIVE_FILTER_ITEMS: Record<
  "all" | "active" | "inactive",
  string
> = {
  all: "All statuses",
  active: "Active",
  inactive: "Inactive",
};

const PRODUCT_TYPE_FILTER_ITEMS: Record<"all" | "single" | "variable", string> =
  {
    all: "All types",
    single: "Single",
    variable: "Variable",
  };

export function AdminProductsListComponent({
  permissions,
}: {
  permissions: string[];
}) {
  const canManage = permissions.includes("product:manage");
  const canRead = canManage || permissions.includes("inventory:view");
  const canReadCatalog = permissions.includes("catalog:manage");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [brandFilter, setBrandFilter] = useState<string>("all");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");
  const [typeFilter, setTypeFilter] = useState<"all" | "single" | "variable">("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalDirty, setCreateModalDirty] = useState(false);
  const [confirmDiscardCreate, setConfirmDiscardCreate] = useState(false);

  const openCreateModal = () => {
    setCreateModalDirty(false);
    setConfirmDiscardCreate(false);
    setIsCreateModalOpen(true);
  };

  const closeCreateModal = () => {
    setIsCreateModalOpen(false);
    setCreateModalDirty(false);
    setConfirmDiscardCreate(false);
  };

  const requestCloseCreateModal = () => {
    if (!createModalDirty) {
      closeCreateModal();
      return;
    }
    setConfirmDiscardCreate(true);
  };

  useEffect(() => {
    if (!isCreateModalOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isCreateModalOpen]);

  useEffect(() => {
    if (!isCreateModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (createModalDirty) {
          setConfirmDiscardCreate(true);
        } else {
          setIsCreateModalOpen(false);
          setCreateModalDirty(false);
          setConfirmDiscardCreate(false);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCreateModalOpen, createModalDirty]);

  const categoriesQuery = useGetCatalogCategories({ enabled: canReadCatalog });
  const brandsQuery = useGetCatalogBrands({ enabled: canReadCatalog });
  const publicCategoriesQuery = useGetPublicCatalogCategories({
    enabled: !canReadCatalog,
  });
  const publicBrandsQuery = useGetPublicCatalogBrands({
    enabled: !canReadCatalog,
  });

  const resolvedCategories = canReadCatalog
    ? (categoriesQuery.data?.items ?? [])
    : (publicCategoriesQuery.data ?? []);
  const resolvedBrands = canReadCatalog
    ? (brandsQuery.data?.items ?? [])
    : (publicBrandsQuery.data?.items ?? []);

  const categoryMap = new Map(
    resolvedCategories.map((cat) => [cat.id, cat.name]),
  );
  const brandMap = new Map(
    resolvedBrands.map((brand) => [brand.id, brand.name]),
  );
  const categoryFilterItems = [
    { value: "all", label: "All categories" },
    ...(categoriesQuery.data?.items ?? []).map((cat) => ({
      value: String(cat.id),
      label: cat.name,
    })),
  ];
  const brandFilterItems = [
    { value: "all", label: "All brands" },
    ...(brandsQuery.data?.items ?? []).map((brand) => ({
      value: String(brand.id),
      label: brand.name,
    })),
  ];

  const productsQuery = useGetAdminProducts(
    {
      page,
      page_size: pageSize,
      search: search || undefined,
      category_id: categoryFilter === "all" ? undefined : Number(categoryFilter),
      brand_id: brandFilter === "all" ? undefined : Number(brandFilter),
      is_active: activeFilter === "all" ? "all" : activeFilter === "active",
      product_type: typeFilter,
    },
    { enabled: canRead },
  );

  const deleteProduct = useDeleteAdminProduct();

  if (!canRead) {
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

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleDelete = async (productId: number) => {
    try {
      await deleteProduct.mutateAsync(productId);
      setConfirmDeleteId(null);
      if (page > 1 && (productsQuery.data?.items.length ?? 0) <= 1) {
        setPage((current) => Math.max(1, current - 1));
      }
      toast.success("Product deleted.");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        toast.error("Your session expired. Please sign in again.");
      } else if (error instanceof ApiError && error.status === 403) {
        toast.error("You do not have permission to delete products.");
      } else {
        toast.error(
          error instanceof ApiError && error.detail
            ? error.detail
            : "Failed to delete product.",
        );
      }
    }
  };

  const data = productsQuery.data;
  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products</h1>
          <p className="text-sm text-muted-foreground">
            Manage products, specifications, variants, pricing, and images.
          </p>
        </div>
        {canManage ? (
          <Button type="button" onClick={openCreateModal}>
            <Plus className="size-4" aria-hidden="true" />
            Add New
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSearchSubmit}
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="sm:col-span-2 flex gap-2">
              <Input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or slug..."
                aria-label="Search products"
              />
              <Button type="submit" variant="secondary">
                Search
              </Button>
            </div>

            {canReadCatalog ? (
              <Select
                value={categoryFilter}
                items={categoryFilterItems}
                onValueChange={(value) => {
                  setCategoryFilter(value ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter by category">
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
            ) : null}

            {canReadCatalog ? (
              <Select
                value={brandFilter}
                items={brandFilterItems}
                onValueChange={(value) => {
                  setBrandFilter(value ?? "all");
                  setPage(1);
                }}
              >
                <SelectTrigger aria-label="Filter by brand">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {brandFilterItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}

            <Select
              value={activeFilter}
              items={PRODUCT_ACTIVE_FILTER_ITEMS}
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
              <SelectTrigger aria-label="Filter by status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={typeFilter}
              items={PRODUCT_TYPE_FILTER_ITEMS}
              onValueChange={(value) => {
                if (
                  value === "all" ||
                  value === "single" ||
                  value === "variable"
                ) {
                  setTypeFilter(value);
                  setPage(1);
                }
              }}
            >
              <SelectTrigger aria-label="Filter by product type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                <SelectItem value="single">Single</SelectItem>
                <SelectItem value="variable">Variable</SelectItem>
              </SelectContent>
            </Select>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base">Catalog products</CardTitle>
            <CardDescription>
              {data ? `${data.total} total product${data.total === 1 ? "" : "s"}` : "Loading..."}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {data ? (
            <AdminTableSummaryBar
              total={data.total}
              page={data.page}
              pageSize={pageSize}
              itemLabel="products"
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          ) : null}
          {productsQuery.isPending ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }, (_, idx) => (
                <Skeleton key={idx} className="h-14 w-full" />
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div role="alert" className="space-y-3 rounded-md border border-border p-4">
              <p className="text-sm font-medium text-destructive">
                {productsQuery.error.status === 401
                  ? "Your admin session has expired. Please sign in again."
                  : productsQuery.error.status === 403
                    ? "You do not have permission to view products."
                    : productsQuery.error.detail || "Failed to load products."}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => productsQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-md border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No products match your current filters.
              </p>
              {canManage ? (
                <Button
                  type="button"
                  size="sm"
                  className="mt-4"
                  onClick={openCreateModal}
                >
                  <Plus className="size-4" aria-hidden="true" />
                  Add New Product
                </Button>
              ) : null}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="py-2.5 pr-4 font-medium">Product</th>
                    <th className="py-2.5 pr-4 font-medium">Category / Brand</th>
                    <th className="py-2.5 pr-4 font-medium">Type</th>
                    <th className="py-2.5 pr-4 font-medium">Price</th>
                    <th className="py-2.5 pr-4 font-medium">Variants</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((product) => {
                    const primaryImage = [...(product.images ?? [])].sort(
                      (a, b) => a.position - b.position,
                    )[0];
                    const resolvedThumbUrl = resolveMediaUrl(primaryImage?.url);
                    const totalStock = product.variants.reduce(
                      (sum, v) => sum + v.stock,
                      0,
                    );

                    return (
                      <tr
                        key={product.id}
                        className="border-b border-border/60 align-middle last:border-b-0"
                      >
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            {resolvedThumbUrl ? (
                              <Image
                                src={resolvedThumbUrl}
                                alt={product.name}
                                width={40}
                                height={40}
                                unoptimized={resolvedThumbUrl.startsWith("/media/")}
                                className="h-10 w-10 shrink-0 rounded-md border border-border object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-dashed border-border bg-muted text-muted-foreground">
                                <ImageOff
                                  className="size-4"
                                  aria-hidden="true"
                                />
                              </div>
                            )}
                            <div>
                              <Link
                                href={`/admin/products/${product.id}`}
                                className="font-medium hover:underline"
                              >
                                {product.name}
                              </Link>
                              <div className="text-xs text-muted-foreground">
                                /{product.slug}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-xs text-muted-foreground">
                          <div>
                            {categoryMap.get(product.category_id) ??
                              `Category #${product.category_id}`}
                          </div>
                          {product.brand_id ? (
                            <div>
                              {brandMap.get(product.brand_id) ??
                                `Brand #${product.brand_id}`}
                            </div>
                          ) : null}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant="outline" className="capitalize">
                            {product.product_type}
                          </Badge>
                        </td>
                        <td className="py-3 pr-4 tabular-nums">
                          {product.offer_price ? (
                            <div>
                              <span className="font-medium">
                                {formatMoney(product.offer_price)}
                              </span>
                              <span className="ml-1.5 text-xs text-muted-foreground line-through">
                                {formatMoney(product.price)}
                              </span>
                            </div>
                          ) : (
                            <span>{formatMoney(product.price)}</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          <div>{product.variants.length} variant(s)</div>
                          <div className="text-muted-foreground">
                            Stock: {totalStock}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <Badge variant={product.is_active ? "default" : "secondary"}>
                            {product.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/products/${product.id}`}
                              className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                              })}
                            >
                              {canManage ? "Edit" : "View"}
                            </Link>
                            {canManage ? (
                              confirmDeleteId === product.id ? (
                                <>
                                  <Button
                                    type="button"
                                    variant="destructive"
                                    size="sm"
                                    disabled={deleteProduct.isPending}
                                    onClick={() => handleDelete(product.id)}
                                  >
                                    {deleteProduct.isPending ? "Deleting..." : "Confirm"}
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
                                  onClick={() => setConfirmDeleteId(product.id)}
                                >
                                  Delete
                                </Button>
                              )
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {data && data.total > 0 ? (
            <AdminTablePagination
              page={data.page}
              totalPages={totalPages}
              onPageChange={setPage}
              ariaLabel="Products pagination"
            />
          ) : null}
        </CardContent>
      </Card>

      {isCreateModalOpen && canManage ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-product-modal-title"
            className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-border bg-background shadow-xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-border px-6 py-4">
              <div>
                <h2
                  id="add-product-modal-title"
                  className="text-lg font-semibold tracking-tight"
                >
                  Add New Product
                </h2>
                <p className="text-xs text-muted-foreground">
                  Upload images, set pricing, configure inventory or variants, and publish.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Close modal"
                onClick={requestCloseCreateModal}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            </div>
            {confirmDiscardCreate ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 border-b border-destructive/30 bg-destructive/10 px-6 py-3 text-sm"
              >
                <p className="font-medium text-destructive">
                  Discard unsaved product data?
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmDiscardCreate(false)}
                  >
                    Keep editing
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={closeCreateModal}
                  >
                    Discard &amp; close
                  </Button>
                </div>
              </div>
            ) : null}
            <div className="overflow-y-auto px-6 py-5">
              <AdminProductCreateForm
                permissions={permissions}
                categories={categoriesQuery.data?.items ?? []}
                brands={brandsQuery.data?.items ?? []}
                inModal
                onDirtyChange={setCreateModalDirty}
                onCancel={requestCloseCreateModal}
                onCreated={closeCreateModal}
              />
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
