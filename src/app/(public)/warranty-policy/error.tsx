"use client";

import { CmsRouteError } from "@/Components/CmsComponents/CmsRouteError";

export default function WarrantyPolicyError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CmsRouteError reset={reset} />;
}
