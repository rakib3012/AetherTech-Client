import type { Metadata } from "next";
import type { ReactNode } from "react";

import { Ga4Script } from "@/Components/Analytics/Ga4Script";
import { MetaPixelScript } from "@/Components/Analytics/MetaPixelScript";
import { CartExperience } from "@/Components/CartComponents/CartExperience";
import { FooterComponent } from "@/Components/FooterComponents/FooterComponent";
import { NavbarComponent } from "@/Components/HeaderComponents/NavbarComponent";
import { getPublicSettings } from "@/lib/api/server/settings";

export async function generateMetadata(): Promise<Metadata> {
  const publicSettings = await getPublicSettings();
  const verificationCode = publicSettings?.google_site_verification?.trim();

  if (!verificationCode) {
    return {};
  }

  return {
    verification: {
      google: verificationCode,
    },
  };
}

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const publicSettings = await getPublicSettings();
  const announcementText = publicSettings?.announcement_bar_enabled
    ? publicSettings.announcement_bar_text.trim()
    : "";

  return (
    <div className="flex min-h-screen flex-col">
      <MetaPixelScript pixelId={publicSettings?.meta_pixel_id ?? ""} />
      <Ga4Script measurementId={publicSettings?.ga4_measurement_id ?? ""} />
      {announcementText ? (
        <div
          role="status"
          aria-live="polite"
          className="bg-primary px-4 py-2 text-center text-xs font-medium text-primary-foreground sm:text-sm"
        >
          <div className="mx-auto max-w-7xl">{announcementText}</div>
        </div>
      ) : null}
      <NavbarComponent />
      <CartExperience />

      <main className="w-full flex-1">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
      </main>

      <footer>
        <FooterComponent publicSettings={publicSettings} />
      </footer>
    </div>
  );
}
