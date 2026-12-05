import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminDashboardComponent } from "@/Components/AdminDashboardComponents/AdminDashboardComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.adminDashboard.title,
  description: en.adminDashboard.subtitle,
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
