import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountDashboardComponent } from "@/Components/AccountComponents/AccountDashboardComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.account.metaTitle,
  description: en.account.metaDescription,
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
