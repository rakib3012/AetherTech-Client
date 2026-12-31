import { isAdminPath } from "@/lib/analytics/metaPixel";

const GA4_MEASUREMENT_ID_RE = /^G-[A-Z0-9]{4,20}$/;

type GtagFunction = (
  command: "js" | "config" | "event",
  targetOrEvent: string | Date,
  params?: Record<string, unknown>,
) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFunction;
  }
}

export function isValidGa4MeasurementId(measurementId: string): boolean {
  return GA4_MEASUREMENT_ID_RE.test(measurementId.trim());
}

export function trackGa4Event(
  eventName: string,
  params?: Record<string, unknown>,
): void {
  if (typeof window === "undefined") return;
  if (isAdminPath(window.location.pathname)) return;
  if (typeof window.gtag !== "function") return;

  try {
    window.gtag("event", eventName, params ?? {});
  } catch {
    // Never interrupt storefront flows if GA4 is blocked by a browser extension.
  }
}
