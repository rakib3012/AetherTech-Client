import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminInventoryStockInComponent } from "@/Components/Admin-Inventory/AdminInventoryStockInComponent";
import { buttonVariants } from "@/Components/ui/button";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Stock In",
  description: "Record single or bulk stock-in and stock adjustments.",
  alternates: {
    canonical: "/admin/inventory/stock-in",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminInventoryStockInPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Stock In is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">Refresh the page and try again.</p>
      </section>
    );
  }

  const canAccess =
    session.admin.permissions.includes("inventory:stock_in") ||
    session.admin.permissions.includes("inventory:adjust");

  if (!canAccess) {
    return (
      <section role="alert" className="space-y-4 rounded-lg border border-border bg-card p-6">
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Access denied</h1>
          <p className="text-sm text-muted-foreground">
            Your current role does not have permission to view this admin section.
          </p>
        </div>
        <Link href="/admin/inventory" className={buttonVariants({ variant: "outline" })}>
          Back to overview
        </Link>
      </section>
    );
  }

  return <AdminInventoryStockInComponent permissions={session.admin.permissions} />;
}
