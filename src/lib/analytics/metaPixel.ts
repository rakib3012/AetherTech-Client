const META_PIXEL_ID_RE = /^\d{5,30}$/;

type MetaFbqFunction = (
  command: "init" | "track" | "trackCustom",
  eventOrPixelId: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string },
) => void;

declare global {
  interface Window {
    fbq?: MetaFbqFunction;
  }
}

export function isValidMetaPixelId(pixelId: string): boolean {
  return META_PIXEL_ID_RE.test(pixelId.trim());
}

export function isAdminPath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function readMetaBrowserCookies(cookieString?: string): {
  fbp: string | null;
  fbc: string | null;
} {
  const source =
    cookieString !== undefined
      ? cookieString
      : typeof document !== "undefined"
        ? document.cookie
        : "";

  if (!source) {
    return { fbp: null, fbc: null };
  }

  let fbp: string | null = null;
  let fbc: string | null = null;

  for (const part of source.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;

    const name = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    if (!rawValue) continue;

    if (name === "_fbp") {
      fbp = rawValue;
    } else if (name === "_fbc") {
      fbc = rawValue;
    }
  }

  return { fbp, fbc };
}

export function generateMetaEventId(prefix = "evt"): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function trackMetaEvent(
  eventName: string,
  params?: Record<string, unknown>,
  eventId?: string,
): void {
  if (typeof window === "undefined") return;
  if (isAdminPath(window.location.pathname)) return;
  if (typeof window.fbq !== "function") return;

  try {
    if (eventId) {
      window.fbq("track", eventName, params ?? {}, { eventID: eventId });
    } else {
      window.fbq("track", eventName, params ?? {});
    }
  } catch {
    // Never interrupt storefront flows if Pixel is blocked by a browser extension.
  }
}
