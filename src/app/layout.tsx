import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { QueryProvider } from "@/Components/providers/QueryProvider";
import { getSiteUrl } from "@/lib/api/env";

const themeInitScript = `(function(){try{if(localStorage.getItem("aethertech-theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "AetherTech — Trusted Tech & Electronics Store in Bangladesh",
    template: "%s | AetherTech",
  },
  description: "Trusted Tech & Electronics Store in Bangladesh",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full font-sans antialiased" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
