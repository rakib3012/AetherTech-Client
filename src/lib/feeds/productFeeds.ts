import { resolveMediaUrl } from "@/lib/api/media";
import type { ProductFeedItem } from "@/lib/types/storefrontTypes";

const FORMULA_PREFIX_RE = /^[=+\-@\t\r]/;

function normalizeSiteUrl(siteUrl: string): string {
  return siteUrl.trim().replace(/\/+$/, "");
}

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function resolveAbsoluteImageUrl(
  imageUrl: string | null | undefined,
  siteUrl: string,
): string {
  const normalized = resolveMediaUrl(imageUrl);
  if (!normalized) return "";
  if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
    return normalized;
  }
  const baseUrl = normalizeSiteUrl(siteUrl);
  if (normalized.startsWith("/")) {
    return `${baseUrl}${normalized}`;
  }
  return `${baseUrl}/${normalized}`;
}

function buildProductLink(productSlug: string, siteUrl: string): string {
  return `${normalizeSiteUrl(siteUrl)}/products/${encodeURIComponent(productSlug)}`;
}

function formatPrice(amount: string, currency: string): string {
  return `${amount} ${currency}`;
}

function neutralizeCsvFormula(value: string): string {
  if (FORMULA_PREFIX_RE.test(value)) {
    return `'${value}`;
  }
  return value;
}

function escapeCsvCell(value: string): string {
  if (
    value.includes(",") ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r")
  ) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

export function buildGoogleMerchantXml(
  items: ProductFeedItem[],
  siteUrl: string,
): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const itemXml = items
    .map((item) => {
      const lines = [
        "    <item>",
        `      <g:id>${escapeXml(item.sku)}</g:id>`,
        `      <g:title>${escapeXml(item.title)}</g:title>`,
        `      <g:description>${escapeXml(item.description || item.title)}</g:description>`,
        `      <g:link>${escapeXml(buildProductLink(item.product_slug, baseUrl))}</g:link>`,
      ];

      const imageLink = resolveAbsoluteImageUrl(item.image_url, baseUrl);
      if (imageLink) {
        lines.push(`      <g:image_link>${escapeXml(imageLink)}</g:image_link>`);
      }

      lines.push(
        `      <g:availability>${escapeXml(item.availability)}</g:availability>`,
        "      <g:condition>new</g:condition>",
        `      <g:price>${escapeXml(formatPrice(item.price, item.currency))}</g:price>`,
      );

      if (item.offer_price != null && item.offer_price !== "") {
        lines.push(
          `      <g:sale_price>${escapeXml(formatPrice(item.offer_price, item.currency))}</g:sale_price>`,
        );
      }

      const brand = item.brand_name?.trim() || "AetherTech";
      lines.push(`      <g:brand>${escapeXml(brand)}</g:brand>`);

      const category = item.category_name?.trim();
      if (category) {
        lines.push(`      <g:product_type>${escapeXml(category)}</g:product_type>`);
      }

      lines.push("    </item>");
      return lines.join("\n");
    })
    .join("\n");

  const channelParts = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    "  <channel>",
    "    <title>AetherTech</title>",
    `    <link>${escapeXml(baseUrl)}</link>`,
    "    <description>AetherTech Electronics Store Product Feed</description>",
  ];

  if (itemXml) {
    channelParts.push(itemXml);
  }

  channelParts.push("  </channel>", "</rss>");
  return channelParts.join("\n");
}

const FACEBOOK_CSV_HEADERS = [
  "id",
  "title",
  "description",
  "availability",
  "condition",
  "price",
  "sale_price",
  "link",
  "image_link",
  "brand",
];

export function buildFacebookCatalogCsv(
  items: ProductFeedItem[],
  siteUrl: string,
): string {
  const baseUrl = normalizeSiteUrl(siteUrl);
  const rows = [FACEBOOK_CSV_HEADERS.join(",")];

  for (const item of items) {
    const availability =
      item.availability === "in_stock" ? "in stock" : "out of stock";
    const salePrice =
      item.offer_price != null && item.offer_price !== ""
        ? formatPrice(item.offer_price, item.currency)
        : "";
    const brand = item.brand_name?.trim() || "AetherTech";

    const cells = [
      item.sku,
      neutralizeCsvFormula(item.title),
      neutralizeCsvFormula(item.description || item.title),
      availability,
      "new",
      formatPrice(item.price, item.currency),
      salePrice,
      buildProductLink(item.product_slug, baseUrl),
      resolveAbsoluteImageUrl(item.image_url, baseUrl),
      neutralizeCsvFormula(brand),
    ];

    rows.push(cells.map(escapeCsvCell).join(","));
  }

  return rows.join("\n");
}
