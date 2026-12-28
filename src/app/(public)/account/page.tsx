import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountDashboardComponent } from "@/Components/AccountComponents/AccountDashboardComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";

export const metadata: Metadata = {
  title: "My account",
  description: "Manage your AetherTech profile, saved addresses, and orders.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountPage() {
  const session = await getServerCustomerSession();
  if (session.status !== "authenticated") {
    redirect("/login?next=/account");
  }

  return <AccountDashboardComponent initialCustomer={session.customer} />;
}
