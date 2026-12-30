"use client";

import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";

import { AdminInventorySkeleton } from "@/Components/Admin-Inventory/AdminInventorySkeleton";
import { InventoryLedgerSection } from "@/Components/Admin-Inventory/InventoryLedgerSection";
import { Button, buttonVariants } from "@/Components/ui/button";
import { useInventoryLedger } from "@/lib/hooks/api/inventory";

interface AdminInventoryLedgerComponentProps {
  permissions: string[];
}

export function AdminInventoryLedgerComponent({
  permissions,
}: AdminInventoryLedgerComponentProps) {
  const queryClient = useQueryClient();
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerPageSize, setLedgerPageSize] = useState(20);

  const canView = permissions.includes("inventory:view");
  const ledger = useInventoryLedger(
    { page: ledgerPage, page_size: ledgerPageSize },
    { enabled: canView },
  );

  if (!canView) {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Stock Ledger</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You do not have permission to view the stock ledger.
        </p>
      </section>
    );
  }

  if (ledger.isPending) {
    return <AdminInventorySkeleton />;
  }

  if (ledger.isError || !ledger.data) {
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-destructive/30 p-6">
        <h1 className="text-xl font-semibold">Stock ledger could not be loaded</h1>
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
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Stock Ledger</h1>
          <p className="text-sm text-muted-foreground">
            Complete history of stock-ins, orders, adjustments and restocks.
          </p>
        </div>
        <Link href="/admin/inventory" className={buttonVariants({ variant: "outline" })}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to overview
        </Link>
      </div>

      <InventoryLedgerSection
        ledger={ledger.data}
        pageSize={ledgerPageSize}
        onPageChange={setLedgerPage}
        onPageSizeChange={(nextSize) => {
          setLedgerPageSize(nextSize);
          setLedgerPage(1);
        }}
      />
    </section>
  );
}
