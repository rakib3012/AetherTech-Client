import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { CustomerRegisterComponent } from "@/Components/AuthComponents/CustomerRegisterComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";

export const metadata: Metadata = {
  title: "Create your AetherTech account",
  description: "Faster repeat orders and your order history in one place.",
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
