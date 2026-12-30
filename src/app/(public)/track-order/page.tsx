import type { Metadata } from "next";

import { TrackOrderComponent } from "@/Components/TrackOrderComponents/TrackOrderComponent";
import { getPublicSettings } from "@/lib/api/server/settings";

export const metadata: Metadata = {
  title: "Track Order",
  description:
    "Track your AetherTech Cash on Delivery order status using your order number and phone number.",
  robots: { index: false, follow: false },
};

interface TrackOrderPageProps {
  searchParams: Promise<{ order?: string | string[] }>;
}

export default async function TrackOrderPage({
  searchParams,
}: TrackOrderPageProps) {
  const [resolvedParams, publicSettings] = await Promise.all([
    searchParams,
    getPublicSettings(),
  ]);

  const rawOrder = resolvedParams.order;
  const initialOrderNumber =
    typeof rawOrder === "string" ? rawOrder.trim() : "";

  return (
    <TrackOrderComponent
      initialOrderNumber={initialOrderNumber}
      publicSettings={publicSettings}
    />
  );
}
