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

export const metadata: Metadata = {
  title: "Access denied",
  description:
    "Your current role does not have permission to view this admin section.",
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
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <HugeiconsIcon icon={Shield01Icon} size={24} />
          </div>
          <CardTitle className="text-xl">
            <h1>Access denied</h1>
          </CardTitle>
          <CardDescription>
            Your current role does not have permission to view this admin section.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center gap-3 pt-2">
          <Link href="/admin" className={buttonVariants({ variant: "default" })}>
            Back to admin dashboard
          </Link>
          <Link href="/admin/login" className={buttonVariants({ variant: "outline" })}>
            Go to login
          </Link>
        </CardContent>
      </Card>
    </main>
  );
}
