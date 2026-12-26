"use client";

import { CmsRouteError } from "@/Components/CmsComponents/CmsRouteError";

export default function FaqError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CmsRouteError reset={reset} />;
}
