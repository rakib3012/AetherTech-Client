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
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <HugeiconsIcon icon={LockPasswordIcon} size={22} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            {en.brand.adminTitle}
          </h1>
          <p className="text-xs text-muted-foreground">{en.adminAuth.loginSubtitle}</p>
        </div>

        <Card className="p-2 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{en.adminAuth.loginTitle}</CardTitle>
            <CardDescription>{en.adminAuth.loginSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <AdminLoginForm reason={reason} nextPath={nextPath} />
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            href="/"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {en.common.backHome}
          </Link>
        </div>
      </div>
    </div>
  );
}
