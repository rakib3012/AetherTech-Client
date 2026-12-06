import { en } from "@/lib/i18n/en";

export function FooterComponent() {
  return (
    <div className="border-t border-border bg-muted/20 py-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
        <span className="font-semibold text-foreground">{en.brand.name}</span>
        <span>{en.brand.tagline}</span>
      </div>
    </div>
  );
}
