import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminCmsComponent } from "@/Components/Admin-Cms/AdminCmsComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.adminCms.title,
  description: en.adminCms.subtitle,
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminCmsPage() {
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

  return <AdminCmsComponent permissions={session.admin.permissions} />;
}
