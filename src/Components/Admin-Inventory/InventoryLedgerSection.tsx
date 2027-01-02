"use client";

import { useState } from "react";

import {
  AdminTablePagination,
  AdminTableSummaryBar,
} from "@/Components/ui/admin-table-pagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import { Input } from "@/Components/ui/input";
import { Label } from "@/Components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/Components/ui/select";
import type { InventoryLedger } from "@/lib/types/inventoryTypes";

const DHAKA_LEDGER_DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});

const REASON_LABELS: Record<string, string> = {
  order_confirm: "Order Confirmed",
  stock_in: "Stock In",
  adjustment: "Manual Adjustment",
  order_cancel_restore: "Order Cancelled Restore",
};

function formatLedgerDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return DHAKA_LEDGER_DATE_FORMATTER.format(date);
}

function formatReasonLabel(reason: string): string {
  const normalized = reason.trim().toLowerCase().replace(/\s+/g, "_");
  if (REASON_LABELS[normalized]) {
    return REASON_LABELS[normalized];
  }
  return reason
    .replaceAll("_", " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

interface InventoryLedgerSectionProps {
  ledger: InventoryLedger;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (nextSize: number) => void;
}

export function InventoryLedgerSection({
  ledger,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: InventoryLedgerSectionProps) {
  const [search, setSearch] = useState("");
  const [reasonFilter, setReasonFilter] = useState<string>("all");
  const totalPages = Math.max(1, Math.ceil(ledger.total / ledger.page_size));

  const distinctReasons = Array.from(
    new Set(ledger.items.map((entry) => entry.reason)),
  );
  const reasonFilterItems = [
    { value: "all", label: "All reasons" },
    ...distinctReasons.map((reason) => ({
      value: reason,
      label: formatReasonLabel(reason),
    })),
  ];

  const trimmedSearch = search.trim().toLowerCase();
  const filteredItems = ledger.items.filter((entry) => {
    if (reasonFilter !== "all" && entry.reason !== reasonFilter) {
      return false;
    }
    if (!trimmedSearch) return true;
    return (
      entry.product_name.toLowerCase().includes(trimmedSearch) ||
      entry.sku.toLowerCase().includes(trimmedSearch) ||
      (entry.admin_name ?? "system").toLowerCase().includes(trimmedSearch) ||
      (entry.note ?? "").toLowerCase().includes(trimmedSearch)
    );
  });

  return (
    <Card>
      <CardHeader className="gap-4 sm:flex-row sm:items-end sm:justify-between">
        <CardTitle className="text-lg">Stock history ledger</CardTitle>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-56">
            <Label htmlFor="ledger-search">Filter entries</Label>
            <Input
              id="ledger-search"
              className="mt-1"
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Product, SKU, staff or note"
            />
          </div>
          <div className="w-full sm:w-48">
            <Label htmlFor="ledger-reason-filter">Reason</Label>
            <Select
              value={reasonFilter}
              items={reasonFilterItems}
              onValueChange={(value) => setReasonFilter(value ?? "all")}
            >
              <SelectTrigger id="ledger-reason-filter" className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {reasonFilterItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <AdminTableSummaryBar
          total={ledger.total}
          page={ledger.page}
          pageSize={pageSize}
          itemLabel="entries"
          onPageSizeChange={onPageSizeChange}
        />
        {ledger.items.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No stock changes have been recorded yet.
          </p>
        ) : filteredItems.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No stock entries match the current filter on this page.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border text-muted-foreground">
                <tr>
                  <th scope="col" className="px-3 py-3 font-medium">Date</th>
                  <th scope="col" className="px-3 py-3 font-medium">Product / SKU</th>
                  <th scope="col" className="px-3 py-3 font-medium">Reason</th>
                  <th scope="col" className="px-3 py-3 font-medium">Change</th>
                  <th scope="col" className="px-3 py-3 font-medium">Stock after</th>
                  <th scope="col" className="px-3 py-3 font-medium">Staff / Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredItems.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap px-3 py-3">
                      {formatLedgerDate(entry.created_at)}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium">{entry.product_name}</p>
                      <p className="font-mono text-xs text-muted-foreground">{entry.sku}</p>
                    </td>
                    <td className="px-3 py-3">{formatReasonLabel(entry.reason)}</td>
                    <td className="px-3 py-3">{entry.delta > 0 ? `+${entry.delta}` : entry.delta}</td>
                    <td className="px-3 py-3">{entry.stock_after}</td>
                    <td className="px-3 py-3">
                      <p>{entry.admin_name ?? "System"}</p>
                      {entry.note ? (
                        <p className="max-w-xs text-xs text-muted-foreground">{entry.note}</p>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {ledger.total > 0 ? (
          <AdminTablePagination
            page={ledger.page}
            totalPages={totalPages}
            onPageChange={onPageChange}
            ariaLabel="Stock history ledger pagination"
          />
        ) : null}
      </CardContent>
    </Card>
  );
}