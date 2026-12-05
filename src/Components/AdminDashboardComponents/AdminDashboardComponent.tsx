import { Badge } from "@/Components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { en } from "@/lib/i18n/en";
import type { AdminUser } from "@/lib/types/adminAuthTypes";

interface AdminDashboardComponentProps {
  admin: AdminUser;
}

export function AdminDashboardComponent({ admin }: AdminDashboardComponentProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {en.adminDashboard.title}
        </h1>
        <p className="text-sm text-muted-foreground">{en.adminDashboard.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>{en.adminDashboard.roleLabel}</CardDescription>
            <CardTitle className="flex items-center gap-2 text-lg">
              <span>{admin.name}</span>
              <Badge variant="secondary">{admin.role}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {admin.email}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>{en.adminDashboard.nextStepsTitle}</CardDescription>
            <CardTitle className="text-base">{en.brand.adminTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1.5 text-xs text-muted-foreground">
            <p>{en.adminDashboard.categoriesDesc}</p>
            <p>{en.adminDashboard.usersDesc}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{en.adminDashboard.permissionsTitle}</CardTitle>
          <CardDescription>
            {en.adminDashboard.permissionsCountLabel}: {admin.permissions.length}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {admin.permissions.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              {en.adminDashboard.emptyPermissions}
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {admin.permissions.map((permission) => (
                <Badge key={permission} variant="outline">
                  {permission}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
