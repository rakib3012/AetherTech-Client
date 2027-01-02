"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";

import { AdminInventorySkeleton } from "@/Components/Admin-Inventory/AdminInventorySkeleton";
import { StockAdjustmentForm } from "@/Components/Admin-Inventory/StockAdjustmentForm";
import { StockInForm } from "@/Components/Admin-Inventory/StockInForm";
import { Button, buttonVariants } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import { useInventoryOverview } from "@/lib/hooks/api/inventory";

interface AdminInventoryStockInComponentProps {
  permissions: string[];
}

export function AdminInventoryStockInComponent({
  permissions,
}: AdminInventoryStockInComponentProps) {
  const queryClient = useQueryClient();
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    },
    [],
  );

  const canStockIn = permissions.includes("inventory:stock_in");
  const canAdjust = permissions.includes("inventory:adjust");
  const canAccess = canStockIn || canAdjust;

  const overview = useInventoryOverview(
    {
      page: 1,
      page_size: 100,
      search: debouncedSearch || undefined,
    },
    { enabled: canAccess },
  );

  const handleSearchChange = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(value.trim()), 300);
  };

  if (!canAccess) {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Stock In &amp; Adjustments</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to record stock-in or stock adjustments.
        </p>
        <div className="mt-4">
          <Link href="/admin/inventory" className={buttonVariants({ variant: "outline" })}>
            Back to overview
          </Link>
        </div>
      </section>
    );
  }

  if (overview.isPending) {
    return <AdminInventorySkeleton />;
  }

  if (overview.isError || !overview.data) {
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">Variants could not be loaded</h1>
        <p className="text-sm text-muted-foreground">Please try again.</p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => void queryClient.invalidateQueries({ queryKey: ["inventory"] })}
          >
            Retry
          </Button>
          <Link href="/admin/inventory" className={buttonVariants({ variant: "outline" })}>
            Back to overview
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {canAdjust ? "Stock In & Adjustments" : "Stock In"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {canAdjust
              ? "Record single or bulk stock-in entries and authorized stock adjustments."
              : "Record single or bulk stock-in entries."}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-64">
            <Label htmlFor="stock-in-variant-search">Filter variants</Label>
            <Input
              id="stock-in-variant-search"
              className="mt-1"
              value={search}
              onChange={(event) => handleSearchChange(event.currentTarget.value)}
              placeholder="Search product or SKU"
            />
          </div>
          <Link href="/admin/inventory" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to overview
          </Link>
        </div>
      </div>

      {canStockIn ? <StockInForm variants={overview.data.items} /> : null}
      {canAdjust ? <StockAdjustmentForm variants={overview.data.items} /> : null}
    </section>
  );
}
