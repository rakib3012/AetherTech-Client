"use client";

import { CmsRouteError } from "@/Components/CmsComponents/CmsRouteError";

export default function AboutError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CmsRouteError reset={reset} />;
}
