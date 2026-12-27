import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminProductEditorComponent } from "@/Components/Admin-Products/AdminProductEditorComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: "New Product",
  description: "Create a new product in the AetherTech catalog.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminNewProductPage() {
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

  return <AdminProductEditorComponent permissions={session.admin.permissions} />;
}
