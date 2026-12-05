export function getApiOrigin(): string {
  const origin = process.env.NEXT_PUBLIC_API_ORIGIN?.trim();
  if (!origin) {
    throw new Error("NEXT_PUBLIC_API_ORIGIN environment variable is not configured.");
  }
  return origin.replace(/\/+$/, "");
}

export function getInternalApiUrl(): string {
  const internalUrl =
    process.env.INTERNAL_API_URL?.trim() || process.env.NEXT_PUBLIC_API_ORIGIN?.trim();
  if (!internalUrl) {
    throw new Error("INTERNAL_API_URL environment variable is not configured.");
  }
  return internalUrl.replace(/\/+$/, "");
}

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}
