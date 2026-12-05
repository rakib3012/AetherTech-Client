import { en } from "@/lib/i18n/en";

export function FooterComponent() {
  return (
    <div className="border-t border-border bg-muted/20 py-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row">
        <span className="font-medium text-foreground">{en.brand.name}</span>
        <span>{en.brand.tagline}</span>
      </div>
    </div>
  );
}
