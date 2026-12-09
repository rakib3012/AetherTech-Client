"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/Components/ui/card";
import type { InventoryLedger } from "@/lib/types/inventoryTypes";

interface InventoryLedgerSectionProps {
  ledger: InventoryLedger;
  page: number;
  onPageChange: (page: number) => void;
}

export function InventoryLedgerSection({
  ledger,
  page,
  onPageChange,
}: InventoryLedgerSectionProps) {
  const totalPages = Math.max(1, Math.ceil(ledger.total / ledger.page_size));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Stock history ledger</CardTitle>
      </CardHeader>
      <CardContent>
        {ledger.items.length === 0 ? (
          <p className="rounded-md border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No stock changes have been recorded yet.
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
                {ledger.items.map((entry) => (
                  <tr key={entry.id}>
                    <td className="whitespace-nowrap px-3 py-3">
                      {new Date(entry.created_at).toLocaleString("en-BD", {
                        timeZone: "Asia/Dhaka",
                      })}
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium">{entry.product_name}</p>
                      <p className="font-mono text-xs text-muted-foreground">{entry.sku}</p>
                    </td>
                    <td className="px-3 py-3">{entry.reason.replaceAll("_", " ")}</td>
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
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {ledger.total === 0 ? "No ledger entries" : `${ledger.total} ledger entries`}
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
  );
}