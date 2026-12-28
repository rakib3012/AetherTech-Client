import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CustomerLoginComponent } from "@/Components/AuthComponents/CustomerLoginComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";

export const metadata: Metadata = {
  title: "Sign in to your account",
  description: "Enter your Bangladesh phone number or email to continue.",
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
