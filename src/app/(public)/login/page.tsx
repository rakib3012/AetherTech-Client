import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CustomerLoginComponent } from "@/Components/AuthComponents/CustomerLoginComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.customerAuth.loginTitle,
  description: en.customerAuth.loginSubtitle,
  robots: {
    index: false,
    follow: false,
  },
};

interface CustomerLoginPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

export default async function CustomerLoginPage({ searchParams }: CustomerLoginPageProps) {
  const session = await getServerCustomerSession();
  if (session.status === "authenticated") {
    redirect("/");
  }

  const resolvedParams = await searchParams;
  return <CustomerLoginComponent nextPath={resolvedParams.next} />;
}
