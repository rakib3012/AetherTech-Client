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

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["192.168.1.66"],
  reactCompiler: true,
  images: {
    remotePatterns: getImageRemotePatterns(),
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
