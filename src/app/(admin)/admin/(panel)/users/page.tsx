import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminUsersComponent } from "@/Components/Admin-Users/AdminUsersComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";

export const metadata: Metadata = {
  title: "Admin Users",
  description: "Manage admin and operator staff accounts and security.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminUsersPage() {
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
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Unable to verify your admin session. Please refresh and try again.
        </p>
      </section>
    );
  }

  return <AdminUsersComponent currentAdmin={session.admin} />;
}
