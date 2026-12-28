"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/Components/ui/button";
import { ApiError } from "@/lib/api/client";
import { useCustomerLogout } from "@/lib/hooks/api/auth/logout";

export function CustomerLogoutButton() {
  const router = useRouter();
  const { mutateAsync: logoutCustomer, isPending } = useCustomerLogout();

  const handleLogout = async () => {
    try {
      await logoutCustomer();
      toast.success("Signed out successfully.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(
          error.detail || "An unexpected error occurred. Please try again.",
        );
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
      <LogOut size={16} aria-hidden="true" />
      <span>{isPending ? "Signing out..." : "Sign out"}</span>
    </Button>
  );
}
