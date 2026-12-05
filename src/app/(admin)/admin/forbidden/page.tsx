import { Shield01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/Components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/Components/ui/card";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.adminAuth.forbiddenTitle,
  description: en.adminAuth.forbiddenDescription,
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminForbiddenPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4 py-12">
      <Card className="w-full max-w-md p-2 text-center">
        <CardHeader className="items-center">
          <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <HugeiconsIcon icon={Shield01Icon} size={22} />
          </div>
          <CardTitle className="text-lg">
            <h1>{en.adminAuth.forbiddenTitle}</h1>
          </CardTitle>
          <CardDescription>{en.adminAuth.forbiddenDescription}</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-3 pt-2">
          <Link href="/admin" className={buttonVariants({ variant: "default" })}>
            {en.common.backToAdmin}
          </Link>
          <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
            {en.common.goToLogin}
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
