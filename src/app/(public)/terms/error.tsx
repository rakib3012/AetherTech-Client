"use client";

import { CmsRouteError } from "@/Components/CmsComponents/CmsRouteError";

export default function TermsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <CmsRouteError reset={reset} />;
}
