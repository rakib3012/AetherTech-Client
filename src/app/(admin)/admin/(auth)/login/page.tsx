import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AdminLoginComponent } from "@/Components/AdminAuthComponents/AdminLoginComponent";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.adminAuth.loginTitle,
  description: en.adminAuth.loginSubtitle,
  robots: {
    index: false,
    follow: false,
  },
};

interface AdminLoginPageProps {
  searchParams: Promise<{
    reason?: string;
    next?: string;
  }>;
}

export default async function AdminLoginPage({ searchParams }: AdminLoginPageProps) {
  const session = await getServerAdminSession();
  if (session.status === "authenticated") {
    redirect("/admin");
  }

  const resolvedParams = await searchParams;
  return (
    <AdminLoginComponent
      reason={resolvedParams.reason}
      nextPath={resolvedParams.next}
    />
  );
}
