import type { ReactNode } from "react";

import { MetaPixelScript } from "@/Components/Analytics/MetaPixelScript";
import { CartExperience } from "@/Components/CartComponents/CartExperience";
import { FooterComponent } from "@/Components/FooterComponents/FooterComponent";
import { NavbarComponent } from "@/Components/HeaderComponents/NavbarComponent";
import { getPublicSettings } from "@/lib/api/server/settings";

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
      <header>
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
      </header>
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
