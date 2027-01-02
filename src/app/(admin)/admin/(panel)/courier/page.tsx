import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminCourierComponent } from "@/Components/Admin-Courier/AdminCourierComponent";
import { buttonVariants } from "@/Components/ui/button";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Courier",
  description:
    "Manage Steadfast consignments, sync delivery statuses, and reconcile collected COD amounts.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminCourierPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }

  if (session.status === "error") {
    return (
      <section
        role="alert"
        className="rounded-lg border border-border bg-card p-6"
      >
        <h1 className="text-xl font-semibold">Courier page is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Could not reach the server. Refresh the page and try again.
        </p>
      </section>
    );
  }

  const permissions = session.admin.permissions;
  const canAccessCourier = permissions.includes("courier:reconcile");

  if (!canAccessCourier) {
    return (
      <section
        role="alert"
        className="space-y-4 rounded-lg border border-border bg-card p-6"
      >
        <div className="space-y-1">
          <h1 className="text-xl font-semibold">Access denied</h1>
          <p className="text-sm text-muted-foreground">
            You do not have permission to view Courier &amp; COD Reconciliation.
          </p>
        </div>
        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          ← Back to Overview
        </Link>
      </section>
    );
  }

  return <AdminCourierComponent permissions={permissions} />;
}
