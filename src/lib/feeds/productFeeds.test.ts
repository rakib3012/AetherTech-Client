import { describe, expect, it } from "vitest";

import {
  buildFacebookCatalogCsv,
  buildGoogleMerchantXml,
} from "@/lib/feeds/productFeeds";
import type { ProductFeedItem } from "@/lib/types/storefrontTypes";

const SITE_URL = "https://aethertech.com.bd/";

const SAMPLE_ITEMS: ProductFeedItem[] = [
  {
    sku: "AT-KB-001",
    product_id: 1,
    variant_id: 10,
    product_slug: "rgb-keyboard-pro",
    title: 'RGB Keyboard & Mouse "Pro" <Edition>',
    description: "Mechanical switches, hot-swap & aluminum frame",
    brand_name: "Keychron",
    category_name: "Keyboards & Mice",
    image_url: "/media/products/kb-pro.webp",
    price: "6500.00",
    offer_price: "5900.00",
    currency: "BDT",
    availability: "in_stock",
    available_stock: 12,
  },
  {
    sku: "AT-HUB-002",
    product_id: 2,
    variant_id: 20,
    product_slug: "usb-c-hub",
    title: "=SUM(A1:A2) USB-C Hub",
    description: "+Fast 10Gbps, \"6-in-1\" adapter",
    brand_name: null,
    category_name: null,
    image_url: "https://cdn.aethertech.com.bd/images/hub.webp",
    price: "2200.00",
    offer_price: null,
    currency: "BDT",
    availability: "out_of_stock",
    available_stock: 0,
  },
];

describe("buildGoogleMerchantXml", () => {
  it("renders valid RSS 2.0 XML with escaped text, prices, stock, and resolved image URLs", () => {
    const xml = buildGoogleMerchantXml(SAMPLE_ITEMS, SITE_URL);

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain(
      '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    );
    expect(xml).toContain("<title>AetherTech</title>");
    expect(xml).toContain("<link>https://aethertech.com.bd</link>");
    expect(xml).toContain(
      "<g:title>RGB Keyboard &amp; Mouse &quot;Pro&quot; &lt;Edition&gt;</g:title>",
    );
    expect(xml).toContain(
      "<g:description>Mechanical switches, hot-swap &amp; aluminum frame</g:description>",
    );
    expect(xml).toContain(
      "<g:link>https://aethertech.com.bd/products/rgb-keyboard-pro</g:link>",
    );
    expect(xml).toContain(
      "<g:image_link>https://aethertech.com.bd/media/products/kb-pro.webp</g:image_link>",
    );
    expect(xml).toContain("<g:availability>in_stock</g:availability>");
    expect(xml).toContain("<g:price>6500.00 BDT</g:price>");
    expect(xml).toContain("<g:sale_price>5900.00 BDT</g:sale_price>");
    expect(xml).toContain("<g:brand>Keychron</g:brand>");
    expect(xml).toContain(
      "<g:product_type>Keyboards &amp; Mice</g:product_type>",
    );

    // Second item: no offer_price, out_of_stock, fallback brand, external CDN image
    expect(xml).toContain("<g:availability>out_of_stock</g:availability>");
    expect(xml).toContain("<g:price>2200.00 BDT</g:price>");
    expect(xml).toContain("<g:brand>AetherTech</g:brand>");
    expect(xml).toContain(
      "<g:image_link>https://cdn.aethertech.com.bd/images/hub.webp</g:image_link>",
    );
    expect(xml.match(/<g:sale_price>/g)).toHaveLength(1);
    expect(xml.match(/<g:product_type>/g)).toHaveLength(1);
  });
});

describe("buildFacebookCatalogCsv", () => {
  it("outputs header, availability formatting, sale price, RFC 4180 escaping, and formula safety", () => {
    const csv = buildFacebookCatalogCsv(SAMPLE_ITEMS, SITE_URL);
    const lines = csv.split("\n");

    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe(
      "id,title,description,availability,condition,price,sale_price,link,image_link,brand",
    );

    expect(lines[1]).toBe(
      [
        "AT-KB-001",
        '"RGB Keyboard & Mouse ""Pro"" <Edition>"',
        '"Mechanical switches, hot-swap & aluminum frame"',
        "in stock",
        "new",
        "6500.00 BDT",
        "5900.00 BDT",
        "https://aethertech.com.bd/products/rgb-keyboard-pro",
        "https://aethertech.com.bd/media/products/kb-pro.webp",
        "Keychron",
      ].join(","),
    );

    expect(lines[2]).toBe(
      [
        "AT-HUB-002",
        "'=SUM(A1:A2) USB-C Hub",
        `"'` + `+Fast 10Gbps, ""6-in-1"" adapter"`,
        "out of stock",
        "new",
        "2200.00 BDT",
        "",
        "https://aethertech.com.bd/products/usb-c-hub",
        "https://cdn.aethertech.com.bd/images/hub.webp",
        "AetherTech",
      ].join(","),
    );
  });
});
