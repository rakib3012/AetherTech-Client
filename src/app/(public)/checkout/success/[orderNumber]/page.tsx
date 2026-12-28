import type { Metadata } from "next";

import { CheckoutSuccess } from "@/Components/CheckoutComponents/CheckoutSuccess";

type CheckoutSuccessPageProps = {
  params: Promise<{ orderNumber: string }>;
};

export const metadata: Metadata = {
  title: "Order confirmed",
  robots: { index: false, follow: false },
};

export default async function CheckoutSuccessPage({ params }: CheckoutSuccessPageProps) {
  const { orderNumber } = await params;
  return <CheckoutSuccess orderNumber={decodeURIComponent(orderNumber)} />;
}
