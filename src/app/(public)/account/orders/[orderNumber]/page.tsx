import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AccountOrderDetailComponent } from "@/Components/AccountComponents/AccountOrderDetailComponent";
import { getServerCustomerSession } from "@/lib/api/server/customerAuth";
import { en } from "@/lib/i18n/en";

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
    title: en.account.orderDetailMetaTitle(decodedOrderNumber),
    description: en.account.orderDetailMetaDescription,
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
