import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminDashboardComponent } from "@/Components/AdminDashboardComponents/AdminDashboardComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Admin Overview",
  description: "Order counts by status and cash flow summary.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return null;
  }

  return <AdminDashboardComponent admin={session.admin} />;
}
