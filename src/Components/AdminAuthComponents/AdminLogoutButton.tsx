"use client";

import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useAdminLogout } from "@/lib/hooks/api/adminAuth/logout";
import { en } from "@/lib/i18n/en";

export function AdminLogoutButton() {
  const router = useRouter();
  const { mutateAsync: logoutAdmin, isPending } = useAdminLogout();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      toast.success(en.adminAuth.logoutSuccess);
      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.detail || en.errors.unexpected);
        if (error.status === 401) {
          router.push("/admin/login?reason=expired");
          router.refresh();
        }
        return;
      }
      toast.error(en.errors.unexpected);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleLogout}
      className="gap-1.5"
    >
      <HugeiconsIcon icon={Logout01Icon} size={14} />
      <span>{isPending ? en.common.signingOut : en.common.signOut}</span>
    </Button>
  );
}
