import type { NextConfig } from "next";

function getImageRemotePatterns(): NonNullable<
  NextConfig["images"]
>["remotePatterns"] {
  const origins = [
    process.env.INTERNAL_API_URL,
    process.env.NEXT_PUBLIC_API_ORIGIN,
    ...(process.env.NEXT_IMAGE_REMOTE_ORIGINS?.split(",") ?? []),
  ];

  return Array.from(
    new Set(origins.map((origin) => origin?.trim()).filter(Boolean)),
  ).flatMap((origin) => {
    try {
      const url = new URL(origin!);
      if (url.protocol !== "http:" && url.protocol !== "https:") return [];
      return [
        {
          protocol: url.protocol.slice(0, -1) as "http" | "https",
          hostname: url.hostname,
          ...(url.port ? { port: url.port } : {}),
          pathname: "/**",
        },
      ];
    } catch {
      return [];
    }
  });
}

function getAllowedDevOrigins(): string[] {
  return (process.env.NEXT_ALLOWED_DEV_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function getBackendOrigin(): string {
  return (
    process.env.INTERNAL_API_URL ||
    process.env.NEXT_PUBLIC_API_ORIGIN ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
}

const nextConfig: NextConfig = {
  allowedDevOrigins: getAllowedDevOrigins(),
  reactCompiler: true,
  images: {
    remotePatterns: getImageRemotePatterns(),
  },
  async rewrites() {
    const backendOrigin = getBackendOrigin();
    if (!backendOrigin) return [];

    return [
      {
        source: "/media/:path*",
        destination: `${backendOrigin}/media/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
