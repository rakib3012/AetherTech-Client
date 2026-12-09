import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminInventoryComponent } from "@/Components/Admin-Inventory/AdminInventoryComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Inventory",
  description: "Admin inventory overview, stock updates and ledger.",
  alternates: {
    canonical: "/admin/inventory",
  },
  openGraph: {
    title: "Inventory",
    description: "Admin inventory overview, stock updates and ledger.",
    url: "/admin/inventory",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminInventoryPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Inventory is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">Refresh the page and try again.</p>
      </section>
    );
  }

  return <AdminInventoryComponent permissions={session.admin.permissions} />;
}