"use client";

import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useCustomerLogout } from "@/lib/hooks/api/auth/logout";
import { en } from "@/lib/i18n/en";

export function CustomerLogoutButton() {
  const router = useRouter();
  const { mutateAsync: logoutCustomer, isPending } = useCustomerLogout();

  const handleLogout = async () => {
    try {
      await logoutCustomer();
      toast.success(en.customerAuth.logoutSuccess);
      router.push("/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.detail || en.errors.unexpected);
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
