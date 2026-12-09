"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { VariantInventoryActions } from "@/Components/Admin-Inventory/VariantInventoryActions";
import type { InventoryOverview } from "@/lib/types/inventoryTypes";

interface InventoryOverviewSectionProps {
  inventory: InventoryOverview;
  permissions: string[];
  search: string;
  onSearchChange: (value: string) => void;
  page: number;
  onPageChange: (page: number) => void;
}

export function InventoryOverviewSection({
  inventory,
  permissions,
  search,
  onSearchChange,
  page,
  onPageChange,
}: InventoryOverviewSectionProps) {
  const { kpis } = inventory;
  const canViewCost = permissions.includes("inventory:cost");
  const canConfigure = permissions.includes("inventory:configure");
  const canUpdateSku = permissions.includes("inventory:sku_update");
  const totalPages = Math.max(1, Math.ceil(inventory.total / inventory.page_size));

  const stats = [
    { label: "Variants", value: kpis.total_variants },
    { label: "Physical units", value: kpis.total_physical_units },
    { label: "Reserved units", value: kpis.total_reserved_units },
    { label: "Low / out of stock", value: `${kpis.low_stock_count} / ${kpis.out_of_stock_count}` },
  ];

  return (
    <section className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">{stat.value}</CardContent>
          </Card>
        ))}
        {canViewCost ? (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total stock value
              </CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
              {kpis.total_stock_value === null ? "—" : `৳${kpis.total_stock_value}`}
            </CardContent>
          </Card>
        ) : null}
      </div>

      <Card>
        <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <CardTitle className="text-lg">Available stock</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Available stock already excludes active holds.
            </p>
          </div>
          <div className="w-full sm:max-w-xs">
            <Label htmlFor="inventory-search">Search products or SKUs</Label>
            <Input
              id="inventory-search"
              className="mt-1"
              value={search}
              onChange={(event) => onSearchChange(event.currentTarget.value)}
              placeholder="Search inventory"
            />
          </div>
        </CardHeader>
        <CardContent>
          {inventory.items.length === 0 ? (
            <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No inventory variants match this search.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-3 py-3 font-medium">Product / SKU</th>
                    <th scope="col" className="px-3 py-3 font-medium">Stock</th>
                    <th scope="col" className="px-3 py-3 font-medium">Available</th>
                    <th scope="col" className="px-3 py-3 font-medium">Tracking</th>
                    {canViewCost ? (
                      <th scope="col" className="px-3 py-3 font-medium">Unit cost</th>
                    ) : null}
                    <th scope="col" className="px-3 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {inventory.items.map((variant) => (
                    <tr key={variant.variant_id} className="align-top">
                      <td className="px-3 py-4">
                        <p className="font-medium">{variant.product_name}</p>
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          {variant.sku || "No SKU"} · {Object.values(variant.options).join(" / ") || "Default"}
                        </p>
                        {!variant.is_active || !variant.product_is_active ? (
                          <span className="mt-1 inline-block text-xs text-muted-foreground">
                            Inactive
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-4">
                        <p>{variant.stock}</p>
                        <p className="text-xs text-muted-foreground">
                          {variant.reserved_qty} held
                        </p>
                      </td>
                      <td className="px-3 py-4">
                        <span className={variant.is_low_stock ? "font-semibold text-destructive" : ""}>
                          {variant.available_stock}
                        </span>
                        <p className="text-xs text-muted-foreground">
                          Alert at {variant.low_stock_alert}
                        </p>
                      </td>
                      <td className="px-3 py-4">{variant.track_stock ? "On" : "Off"}</td>
                      {canViewCost ? (
                        <td className="px-3 py-4">
                          {variant.unit_cost === null ? "—" : `৳${variant.unit_cost}`}
                        </td>
                      ) : null}
                      <td className="max-w-sm px-3 py-4">
                        <VariantInventoryActions
                          variant={variant}
                          canConfigure={canConfigure}
                          canUpdateSku={canUpdateSku}
                          canManageCost={canViewCost}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {inventory.total === 0
                ? "No variants"
                : `${(page - 1) * inventory.page_size + 1}–${Math.min(
                    page * inventory.page_size,
                    inventory.total,
                  )} of ${inventory.total}`}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className="min-h-10 rounded-md border border-input px-3 text-sm disabled:opacity-50"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className="min-h-10 rounded-md border border-input px-3 text-sm disabled:opacity-50"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}