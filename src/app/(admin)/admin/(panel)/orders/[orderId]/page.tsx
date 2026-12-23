import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { AdminOrderDetailComponent } from "@/Components/Admin-Orders/AdminOrderDetailComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Order details",
  description: "Admin order detail, status actions, internal notes, RMA and printable invoice.",
  robots: {
    index: false,
    follow: false,
  },
};

type AdminOrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function AdminOrderDetailPage({ params }: AdminOrderDetailPageProps) {
  const { orderId } = await params;
  const parsedOrderId = Number(orderId);
  if (!Number.isInteger(parsedOrderId) || parsedOrderId < 1) {
    notFound();
  }

  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">Order is unavailable</h1>
        <p className="mt-2 text-sm text-muted-foreground">Refresh the page and try again.</p>
      </section>
    );
  }

  return (
    <AdminOrderDetailComponent
      orderId={parsedOrderId}
      role={session.admin.role}
      permissions={session.admin.permissions}
    />
  );
}
