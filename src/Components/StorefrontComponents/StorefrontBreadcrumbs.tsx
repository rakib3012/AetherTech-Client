import Link from "next/link";

import { JsonLd } from "@/Components/seo/JsonLd";
import { getSiteUrl } from "@/lib/api/env";
import { en } from "@/lib/i18n/en";

export type BreadcrumbItem = { label: string; href?: string };

export function StorefrontBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  const breadcrumbItems = [{ label: en.catalog.homeBreadcrumb, href: "/" }, ...items];
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: new URL(item.href, siteUrl).toString() } : {}),
    })),
  };

  return (
    <>
      <nav aria-label={en.catalog.breadcrumbs} className="mb-5 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-2">
          {breadcrumbItems.map((item, index) => (
            <li key={`${item.label}-${index}`} className="flex items-center gap-2">
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {item.href && index < breadcrumbItems.length - 1 ? (
                <Link href={item.href} className="hover:text-foreground">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={index === breadcrumbItems.length - 1 ? "page" : undefined}>
                  {item.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={jsonLd} />
    </>
  );
}
