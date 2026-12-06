import { LockPasswordIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { AdminLoginForm } from "@/Components/AdminAuthComponents/AdminLoginForm";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { en } from "@/lib/i18n/en";

interface AdminLoginComponentProps {
  reason?: string;
  nextPath?: string;
}

export function AdminLoginComponent({ reason, nextPath }: AdminLoginComponentProps) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <HugeiconsIcon icon={LockPasswordIcon} size={24} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {en.brand.adminTitle}
          </h1>
        </div>

        <Card className="p-2 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">
              <h2>{en.adminAuth.loginTitle}</h2>
            </CardTitle>
            <CardDescription>{en.adminAuth.loginSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <AdminLoginForm reason={reason} nextPath={nextPath} />
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {en.common.backHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
