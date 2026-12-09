import {
  Audit01Icon,
  DashboardSquare01Icon,
  Folder01Icon,
  Shield01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminLogoutButton } from "@/Components/AdminAuthComponents/AdminLogoutButton";
import { Badge } from "@/Components/ui/badge";
import { buttonVariants } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { getServerAdminSession } from "@/lib/api/server/adminAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: {
    default: en.brand.adminTitle,
    template: `%s | ${en.brand.adminTitle}`,
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await getServerAdminSession();

  if (session.status === "unauthenticated") {
    redirect("/admin/login?reason=expired");
  }

  if (session.status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
        <Card className="w-full max-w-md p-2">
          <CardHeader>
            <CardTitle>
              <h1>{en.common.somethingWentWrong}</h1>
            </CardTitle>
            <CardDescription>{en.errors.network}</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Link href="/admin" className={buttonVariants({ variant: "default" })}>
              {en.common.retry}
            </Link>
            <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
              {en.common.goToLogin}
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const { admin } = session;

  return (
    <div className="flex min-h-screen flex-col bg-background md:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-sidebar-border bg-sidebar text-sidebar-foreground md:w-64 md:border-r md:border-b-0">
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <HugeiconsIcon icon={Shield01Icon} size={18} />
          </div>
          <span className="text-base font-semibold tracking-tight text-sidebar-foreground">
            {en.brand.adminTitle}
          </span>
        </div>

        <nav className="flex flex-1 flex-row gap-1.5 overflow-x-auto p-3.5 md:flex-col">
          <Link
            href="/admin"
            className="flex items-center gap-3 rounded-md bg-sidebar-accent px-3.5 py-2.5 text-sm font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent"
          >
            <HugeiconsIcon icon={DashboardSquare01Icon} size={18} />
            <span>{en.nav.adminDashboard}</span>
          </Link>

          {admin.permissions.includes("inventory:view") ? (
            <Link
              href="/admin/inventory"
              className="flex items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>Inventory</span>
            </Link>
          ) : null}

          <span
            aria-disabled="true"
            className="flex cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
          >
            <HugeiconsIcon icon={Folder01Icon} size={18} />
            <span>{en.nav.adminCategories}</span>
          </span>

          <span
            aria-disabled="true"
            className="flex cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
          >
            <HugeiconsIcon icon={UserGroupIcon} size={18} />
            <span>{en.nav.adminUsers}</span>
          </span>

          <span
            aria-disabled="true"
            className="flex cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
          >
            <HugeiconsIcon icon={Audit01Icon} size={18} />
            <span>{en.nav.adminAuditLogs}</span>
          </span>
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-card px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-foreground">{admin.name}</span>
            <Badge variant="secondary">{admin.role}</Badge>
          </div>
          <AdminLogoutButton />
        </header>

        <main className="flex-1 p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
