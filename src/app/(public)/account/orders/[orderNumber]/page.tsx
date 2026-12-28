import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountOrderDetailComponent } from "@/Components/AccountComponents/AccountOrderDetailComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";

interface AccountOrderDetailPageProps {
  params: Promise<{
    orderNumber: string;
  }>;
}

export async function generateMetadata({
  params,
}: AccountOrderDetailPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  const decodedOrderNumber = decodeURIComponent(orderNumber);

  return {
    title: `Order ${decodedOrderNumber}`,
    description: "View your AetherTech order details and status timeline.",
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function AccountOrderDetailPage({
  params,
}: AccountOrderDetailPageProps) {
  const { orderNumber } = await params;
  const decodedOrderNumber = decodeURIComponent(orderNumber);

  const session = await getServerCustomerSession();
  if (session.status !== "authenticated") {
    const nextPath = `/account/orders/${encodeURIComponent(decodedOrderNumber)}`;
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return <AccountOrderDetailComponent orderNumber={decodedOrderNumber} />;
}
