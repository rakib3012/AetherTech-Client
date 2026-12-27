import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminCmsComponent } from "@/Components/Admin-Cms/AdminCmsComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "CMS & Reviews",
  description:
    "Manage storefront banners, static pages, FAQs, and curated product reviews.",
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
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Could not reach the server. Check your connection and try again.
        </p>
      </section>
    );
  }

  return <AdminCmsComponent permissions={session.admin.permissions} />;
}
