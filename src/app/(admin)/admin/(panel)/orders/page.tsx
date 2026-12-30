import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminOrdersComponent } from "@/Components/Admin-Orders/AdminOrdersComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { ORDER_STATUSES } from "@/lib/orders/adminOrderState";
import type { AdminOrderStatus } from "@/lib/types/adminOrderTypes";

export const metadata: Metadata = {
  title: "Orders",
  description: "Admin orders list, filters, status changes, custom order and CSV export.",
  alternates: {
    canonical: "/admin/orders",
  },
  openGraph: {
    title: "Orders",
    description: "Admin orders list, filters, status changes, custom order and CSV export.",
    url: "/admin/orders",
  },
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminOrdersPageProps {
  searchParams: Promise<{ status?: string | string[] }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Orders are unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">Refresh the page and try again.</p>
      </section>
    );
  }

  const { status } = await searchParams;
  const rawStatus = Array.isArray(status) ? status[0] : status;
  const initialStatus =
    rawStatus === "incomplete"
      ? "incomplete"
      : (ORDER_STATUSES.find(
          (entry): entry is AdminOrderStatus => entry === rawStatus,
        ) ?? "all");

  return (
    <AdminOrdersComponent
      permissions={session.admin.permissions}
      initialStatus={initialStatus}
    />
  );
}
