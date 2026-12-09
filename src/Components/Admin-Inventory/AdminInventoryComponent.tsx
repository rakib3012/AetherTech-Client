"use client";

import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { AdminInventorySkeleton } from "@/Components/Admin-Inventory/AdminInventorySkeleton";
import { InventoryLedgerSection } from "@/Components/Admin-Inventory/InventoryLedgerSection";
import { InventoryOverviewSection } from "@/Components/Admin-Inventory/InventoryOverviewSection";
import { InventorySettingsForm } from "@/Components/Admin-Inventory/InventorySettingsForm";
import { StockAdjustmentForm } from "@/Components/Admin-Inventory/StockAdjustmentForm";
import { StockInForm } from "@/Components/Admin-Inventory/StockInForm";
import { Button } from "@/Components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import {
  useInventoryAlerts,
  useInventoryCsvExport,
  useInventoryLedger,
  useInventoryOverview,
  useInventorySettings,
  useInventorySkuSync,
} from "@/lib/hooks/api/inventory";
import type {
  InventoryExportParams,
  InventorySyncReport,
} from "@/lib/types/inventoryTypes";

interface AdminInventoryComponentProps {
  permissions: string[];
}

export function AdminInventoryComponent({ permissions }: AdminInventoryComponentProps) {
  const queryClient = useQueryClient();
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [overviewPage, setOverviewPage] = useState(1);
  const [alertsPage, setAlertsPage] = useState(1);
  const [ledgerPage, setLedgerPage] = useState(1);
  const [syncReport, setSyncReport] = useState<InventorySyncReport | null>(null);

  useEffect(
    () => () => {
      if (searchTimer.current) clearTimeout(searchTimer.current);
    },
    [],
  );

  const canView = permissions.includes("inventory:view");
  const canManageStockIn = permissions.includes("inventory:stock_in");
  const canAdjustStock = permissions.includes("inventory:adjust");
  const canManageSettings = permissions.includes("settings:manage");
  const canSyncExport = permissions.includes("inventory:sync_export");

  const overviewParams = {
    page: overviewPage,
    page_size: 20,
    search: debouncedSearch || undefined,
  };
  const overview = useInventoryOverview(overviewParams, { enabled: canView });
  const alerts = useInventoryAlerts(
    { page: alertsPage, page_size: 20, search: debouncedSearch || undefined },
    { enabled: canView },
  );
  const ledger = useInventoryLedger({ page: ledgerPage, page_size: 20 }, { enabled: canView });
  const settings = useInventorySettings({ enabled: canManageSettings });
  const syncSkus = useInventorySkuSync();
  const exportCsv = useInventoryCsvExport();

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setOverviewPage(1);
    setAlertsPage(1);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(value.trim()), 300);
  };

  if (!canView) {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Inventory</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view inventory.
        </p>
      </section>
    );
  }

  if (overview.isPending) {
    return <AdminInventorySkeleton />;
  }

  if (overview.isError || !overview.data) {
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">Inventory could not be loaded</h1>
        <p className="text-sm text-muted-foreground">Please try again.</p>
        <Button
          variant="outline"
          onClick={() => void queryClient.invalidateQueries({ queryKey: ["inventory"] })}
        >
          Retry
        </Button>
      </section>
    );
  }

  const exportParams: InventoryExportParams = {
    search: debouncedSearch || undefined,
  };

  const handleCsvExport = async () => {
    try {
      const csv = await exportCsv.mutateAsync(exportParams);
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "inventory-export.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      return;
    }
  };

  const handleSkuSync = async () => {
    try {
      setSyncReport(await syncSkus.mutateAsync());
    } catch {
      setSyncReport(null);
    }
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Inventory</h1>
          <p className="text-sm text-muted-foreground">
            Stock availability, low-stock alerts and a complete stock ledger.
          </p>
        </div>
        {canSyncExport ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={syncSkus.isPending} onClick={handleSkuSync}>
              {syncSkus.isPending ? "Checking SKUs…" : "Sync SKUs"}
            </Button>
            <Button variant="outline" disabled={exportCsv.isPending} onClick={handleCsvExport}>
              {exportCsv.isPending ? "Preparing CSV…" : "Export CSV"}
            </Button>
          </div>
        ) : null}
      </div>

      {syncSkus.isError || exportCsv.isError ? (
        <p role="alert" className="text-sm text-destructive">
          {syncSkus.error?.detail ?? exportCsv.error?.detail}
        </p>
      ) : null}

      {syncReport ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">SKU consistency report</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm">
              {syncReport.is_clean
                ? "No SKU consistency issues found."
                : `${syncReport.issues.length} issue(s) found.`}{" "}
              Checked {syncReport.checked_products} products and {syncReport.checked_variants}{" "}
              variants.
            </p>
            {syncReport.issues.length > 0 ? (
              <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                {syncReport.issues.map((issue, index) => (
                  <li key={`${issue.product_id}-${issue.variant_id ?? "product"}-${index}`}>
                    {issue.product_name}: {issue.detail}
                  </li>
                ))}
              </ul>
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      {alerts.isPending ? (
        <p className="text-sm text-muted-foreground">Loading low-stock alerts…</p>
      ) : null}
      {alerts.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Low-stock alerts could not be loaded.
        </p>
      ) : null}
      {alerts.data && alerts.data.total > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Low-stock alerts ({alerts.data.total})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {alerts.data.items.map((item) => (
              <div
                key={item.variant_id}
                className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 last:border-0"
              >
                <span className="font-medium">{item.product_name}</span>
                <span className="text-sm text-muted-foreground">
                  SKU {item.sku} · Available {item.available_stock} · Alert at{" "}
                  {item.low_stock_alert}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 pt-3">
              <p className="text-sm text-muted-foreground">
                Page {alerts.data.page} of{" "}
                {Math.max(1, Math.ceil(alerts.data.total / alerts.data.page_size))}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={alertsPage <= 1}
                  onClick={() => setAlertsPage((current) => current - 1)}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={alertsPage >= Math.max(1, Math.ceil(alerts.data.total / alerts.data.page_size))}
                  onClick={() => setAlertsPage((current) => current + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : alerts.data ? (
        <p className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
          No low-stock alerts right now.
        </p>
      ) : null}

      <InventoryOverviewSection
        inventory={overview.data}
        permissions={permissions}
        search={search}
        onSearchChange={handleSearchChange}
        page={overviewPage}
        onPageChange={setOverviewPage}
      />

      {canManageStockIn ? <StockInForm variants={overview.data.items} /> : null}
      {canAdjustStock ? <StockAdjustmentForm variants={overview.data.items} /> : null}

      {settings.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Stock lock settings could not be loaded.
        </p>
      ) : null}
      {canManageSettings && settings.isPending ? (
        <p className="text-sm text-muted-foreground">Loading stock lock settings…</p>
      ) : null}
      {canManageSettings && settings.data ? (
        <InventorySettingsForm settings={settings.data} />
      ) : null}

      {ledger.isPending ? (
        <p className="text-sm text-muted-foreground">Loading stock history…</p>
      ) : null}
      {ledger.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Stock history could not be loaded.
        </p>
      ) : ledger.data ? (
        <InventoryLedgerSection
          ledger={ledger.data}
          page={ledgerPage}
          onPageChange={setLedgerPage}
        />
      ) : null}
    </section>
  );
}