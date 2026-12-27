"use client";

import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useAdminLogout } from "@/lib/hooks/api/adminAuth/logout";

export function AdminLogoutButton() {
  const router = useRouter();
  const { mutateAsync: logoutAdmin, isPending } = useAdminLogout();

  const handleLogout = async () => {
    try {
      await logoutAdmin();
      toast.success("Signed out of admin panel.");
      router.push("/admin/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(
          error.detail || "An unexpected error occurred. Please try again.",
        );
        if (error.status === 401) {
          router.push("/admin/login?reason=expired");
          router.refresh();
        }
        return;
      }
      toast.error("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={isPending}
      onClick={handleLogout}
      className="gap-2"
    >
      <HugeiconsIcon icon={Logout01Icon} size={16} />
      <span>{isPending ? "Signing out..." : "Sign out"}</span>
    </Button>
  );
}
