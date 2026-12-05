import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CustomerRegisterComponent } from "@/Components/AuthComponents/CustomerRegisterComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  title: en.customerAuth.registerTitle,
  description: en.customerAuth.registerSubtitle,
  robots: {
    index: false,
    follow: false,
  },
};

interface CustomerRegisterPageProps {
  searchParams: Promise<{
    next?: string;
  }>;
}

export default async function CustomerRegisterPage({
  searchParams,
}: CustomerRegisterPageProps) {
  const session = await getServerCustomerSession();
  if (session.status === "authenticated") {
    redirect("/");
  }

  const resolvedParams = await searchParams;
  return <CustomerRegisterComponent nextPath={resolvedParams.next} />;
}
