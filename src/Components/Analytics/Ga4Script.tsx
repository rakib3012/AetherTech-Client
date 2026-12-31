"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";

import { isValidGa4MeasurementId, trackGa4Event } from "@/lib/analytics/ga4";
import { isAdminPath } from "@/lib/analytics/metaPixel";

export function Ga4Script({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const normalizedId = measurementId.trim().toUpperCase();
  const isValid = isValidGa4MeasurementId(normalizedId);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isValid || !pathname || isAdminPath(pathname)) return;
    if (lastTrackedPathRef.current === null) {
      // Initial page_view is sent by gtag('config', ..., { send_page_view: true }).
      lastTrackedPathRef.current = pathname;
      return;
    }
    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      trackGa4Event("page_view", { page_path: pathname });
    }
  }, [isValid, pathname]);

  if (!isValid || !pathname || isAdminPath(pathname)) {
    return null;
  }

  const initScript = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${normalizedId}',{send_page_view:true});`;

  return (
    <>
      <Script
        id="ga4-gtag-js"
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(normalizedId)}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-gtag-init" strategy="afterInteractive">
        {initScript}
      </Script>
    </>
  );
}
