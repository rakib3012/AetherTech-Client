import { Shield01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AdminPushBellButton } from "@/Components/AdminDashboardComponents/AdminPushBellButton";
import {
  AdminMobileNavDrawer,
  AdminSidebarNav,
} from "@/Components/AdminDashboardComponents/AdminSidebarNav";
import { AdminTopBarMenu } from "@/Components/AdminDashboardComponents/AdminTopBarMenu";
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

export const metadata: Metadata = {
  title: {
    default: "AetherTech Admin",
    template: "%s | AetherTech Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

function formatAdminRole(role: string): string {
  switch (role) {
    case "super_admin":
      return "Super Admin";
    case "admin":
      return "Admin";
    case "operator":
      return "Operator";
    default:
      return role
        .split("_")
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
  }
}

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
              <h1>Something went wrong</h1>
            </CardTitle>
            <CardDescription>
              Could not reach the server. Check your connection and try again.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            <Link
              href="/admin"
              className={buttonVariants({ variant: "default" })}
            >
              Try again
            </Link>
            <Link
              href="/admin/login"
              className={buttonVariants({ variant: "outline" })}
            >
              Go to login
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const { admin } = session;
  const formattedRole = formatAdminRole(admin.role);

  return (
    <div className="fixed inset-0 flex h-screen flex-col overflow-hidden bg-background md:flex-row print:static print:block print:h-auto print:overflow-visible">
      <aside className="hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:h-full md:w-64 print:hidden">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-sidebar-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <HugeiconsIcon icon={Shield01Icon} size={18} />
          </div>
          <span className="text-base font-semibold tracking-tight text-sidebar-foreground">
            AetherTech Admin
          </span>
        </div>

        <AdminSidebarNav permissions={admin.permissions} role={admin.role} />
      </aside>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden print:block print:overflow-visible">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 sm:px-6 lg:px-8 print:hidden">
          <div className="flex min-w-0 items-center gap-2.5 md:hidden">
            <AdminMobileNavDrawer
              permissions={admin.permissions}
              role={admin.role}
              adminName={admin.name}
              adminRoleLabel={formattedRole}
            />
            <Link
              href="/admin"
              className="flex min-w-0 items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <HugeiconsIcon icon={Shield01Icon} size={16} />
              </div>
              <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                AetherTech Admin
              </span>
            </Link>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <span className="text-sm font-semibold text-foreground">
              {admin.name}
            </span>
            <Badge variant="secondary">{formattedRole}</Badge>
          </div>

          <div className="flex items-center gap-2">
            <AdminPushBellButton permissions={admin.permissions} />
            <AdminTopBarMenu name={admin.name} role={admin.role} />
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 print:overflow-visible print:p-0">
          <div className="mx-auto w-full max-w-7xl print:max-w-none">{children}</div>
        </main>
      </div>
    </div>
  );
}
