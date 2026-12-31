"use client";

import { usePathname } from "next/navigation";
import Script from "next/script";
import { useEffect, useRef } from "react";

import {
  isAdminPath,
  isValidMetaPixelId,
  trackMetaEvent,
} from "@/lib/analytics/metaPixel";

export function MetaPixelScript({ pixelId }: { pixelId: string }) {
  const pathname = usePathname();
  const trimmedPixelId = pixelId.trim();
  const isValid = isValidMetaPixelId(trimmedPixelId);
  const lastTrackedPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isValid || !pathname || isAdminPath(pathname)) return;
    if (lastTrackedPathRef.current === null) {
      // Initial PageView is fired by the inline init script once fbevents.js loads.
      lastTrackedPathRef.current = pathname;
      return;
    }
    if (lastTrackedPathRef.current !== pathname) {
      lastTrackedPathRef.current = pathname;
      trackMetaEvent("PageView");
    }
  }, [isValid, pathname]);

  if (!isValid || !pathname || isAdminPath(pathname)) {
    return null;
  }

  const initScript = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${trimmedPixelId}');fbq('track','PageView');`;

  return (
    <Script id="meta-pixel-base" strategy="afterInteractive">
      {initScript}
    </Script>
  );
}
