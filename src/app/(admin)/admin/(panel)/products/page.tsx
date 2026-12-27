import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminProductsListComponent } from "@/Components/Admin-Products/AdminProductsListComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Products",
  description: "Manage AetherTech catalog products, variants, and images.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminProductsPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Could not reach the server. Check your connection and try again.
        </p>
      </section>
    );
  }

  return <AdminProductsListComponent permissions={session.admin.permissions} />;
}
