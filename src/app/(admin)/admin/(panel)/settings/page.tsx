import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminSettingsComponent } from "@/Components/Admin-Settings/AdminSettingsComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.adminSettings.title,
  description: en.adminSettings.subtitle,
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminSettingsPage() {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }
  if (session.status === "error") {
    return (
      <section role="alert" className="rounded-lg border border-border bg-card p-6">
        <h1 className="text-xl font-semibold">{en.common.somethingWentWrong}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{en.errors.network}</p>
      </section>
    );
  }

  return <AdminSettingsComponent permissions={session.admin.permissions} />;
}
