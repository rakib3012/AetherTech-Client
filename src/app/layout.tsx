import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { QueryProvider } from "@/Components/providers/QueryProvider";
import { getSiteUrl } from "@/lib/api/env";
import { en } from "@/lib/i18n/en";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${en.brand.name} — ${en.brand.tagline}`,
    template: `%s | ${en.brand.name}`,
  },
  description: en.brand.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full font-sans antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
