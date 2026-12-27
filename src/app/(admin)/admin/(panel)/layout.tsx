import {
  Audit01Icon,
  ClipboardListIcon,
  DashboardSquare01Icon,
  Folder01Icon,
  Settings01Icon,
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

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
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
            <Link
              href="/admin"
              className={buttonVariants({ variant: "default" })}
            >
              {en.common.retry}
            </Link>
            <Link
              href="/admin/login"
              className={buttonVariants({ variant: "outline" })}
            >
              {en.common.goToLogin}
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const { admin } = session;
  const canViewProducts =
    admin.permissions.includes("product:manage") ||
    admin.permissions.includes("inventory:view");
  const canManageCatalog = admin.permissions.includes("catalog:manage");
  const canAccessUsers =
    admin.permissions.includes("user:manage_operators") ||
    admin.permissions.includes("user:manage_admins") ||
    admin.permissions.includes("account:change_own_password");

  return (
    <div className="fixed inset-0 flex h-screen flex-col overflow-hidden bg-background md:flex-row print:static print:block print:h-auto print:overflow-visible">
      <aside className="flex w-full shrink-0 flex-col border-b border-sidebar-border bg-sidebar text-sidebar-foreground md:h-full md:w-64 md:border-r md:border-b-0 print:hidden">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <HugeiconsIcon icon={Shield01Icon} size={18} />
          </div>
          <span className="text-base font-semibold tracking-tight text-sidebar-foreground">
            {en.brand.adminTitle}
          </span>
        </div>

        <nav className="flex flex-1 flex-row gap-1.5 overflow-x-auto p-3.5 md:flex-col md:overflow-x-visible md:overflow-y-auto">
          <Link
            href="/admin"
            className="flex shrink-0 items-center gap-3 rounded-md bg-sidebar-accent px-3.5 py-2.5 text-sm font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-accent"
          >
            <HugeiconsIcon icon={DashboardSquare01Icon} size={18} />
            <span>{en.nav.adminDashboard}</span>
          </Link>

          {admin.permissions.includes("order:view") ? (
            <Link
              href="/admin/orders"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={ClipboardListIcon} size={18} />
              <span>{en.nav.adminOrders}</span>
            </Link>
          ) : null}

          {canViewProducts ? (
            <Link
              href="/admin/products"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminProducts}</span>
            </Link>
          ) : null}

          {admin.permissions.includes("inventory:view") ? (
            <Link
              href="/admin/inventory"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminInventory}</span>
            </Link>
          ) : null}

          {canManageCatalog ? (
            <Link
              href="/admin/categories"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminCategories}</span>
            </Link>
          ) : null}

          {canManageCatalog ? (
            <Link
              href="/admin/brands"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminBrands}</span>
            </Link>
          ) : null}

          {canManageCatalog ? (
            <Link
              href="/admin/attributes"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminAttributes}</span>
            </Link>
          ) : null}

          {canManageCatalog ? (
            <Link
              href="/admin/collections"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminCollections}</span>
            </Link>
          ) : null}

          {admin.permissions.includes("coupon:manage") ? (
            <Link
              href="/admin/coupons"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={ClipboardListIcon} size={18} />
              <span>{en.nav.adminCoupons}</span>
            </Link>
          ) : null}

          {admin.permissions.includes("cms:manage") ? (
            <Link
              href="/admin/cms"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Folder01Icon} size={18} />
              <span>{en.nav.adminCms}</span>
            </Link>
          ) : null}

          {canAccessUsers ? (
            <Link
              href="/admin/users"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={UserGroupIcon} size={18} />
              <span>{en.nav.adminUsers}</span>
            </Link>
          ) : null}

          {admin.permissions.includes("settings:manage") ? (
            <Link
              href="/admin/settings"
              className="flex shrink-0 items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            >
              <HugeiconsIcon icon={Settings01Icon} size={18} />
              <span>{en.nav.adminSettings}</span>
            </Link>
          ) : null}

          <span
            aria-disabled="true"
            className="flex shrink-0 cursor-not-allowed items-center gap-3 rounded-md px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground/60"
          >
            <HugeiconsIcon icon={Audit01Icon} size={18} />
            <span>{en.nav.adminAuditLogs}</span>
          </span>
        </nav>
      </aside>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-6 lg:px-8 print:hidden">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold text-foreground">
              {admin.name}
            </span>
            <Badge variant="secondary">{admin.role}</Badge>
          </div>
          <AdminLogoutButton />
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-6 lg:p-8 print:overflow-visible print:p-0">
          <div className="mx-auto w-full max-w-7xl print:max-w-none">{children}</div>
        </main>
      </div>
    </div>
  );
}
