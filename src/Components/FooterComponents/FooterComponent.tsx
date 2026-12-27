import {
  Banknote,
  Cpu,
  Headphones,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";

import { en } from "@/lib/i18n/en";
import type { PublicSettings } from "@/lib/types/settingsTypes";

interface FooterComponentProps {
  publicSettings?: PublicSettings | null;
}

const TRUST_HIGHLIGHTS = [
  {
    icon: Banknote,
    title: "Cash on Delivery",
    description: "Pay when your order arrives",
  },
  {
    icon: ShieldCheck,
    title: "Official & Seller Warranty",
    description: "Verified electronics",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    description: "Dhaka & all 64 districts",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description: "Call or WhatsApp assistance",
  },
] as const;

const SHOP_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/offers", label: "Offers" },
  { href: "/reviews", label: "Customer Reviews" },
  { href: "/account", label: "My Account" },
] as const;

const SUPPORT_LINKS = [
  { href: "/contact", label: "Contact Us" },
  { href: "/faq", label: "FAQ" },
  { href: "/return-policy", label: "Return Policy" },
  { href: "/warranty-policy", label: "Warranty Policy" },
] as const;

const COMPANY_LINKS = [
  { href: "/about", label: "About AetherTech" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/privacy", label: "Privacy Policy" },
] as const;

const linkClassName =
  "inline-flex min-h-10 items-center rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function buildWhatsAppHref(rawNumber: string, template?: string): string | null {
  const digits = rawNumber.replace(/\D/g, "");
  if (!digits) return null;
  const normalized =
    digits.length === 11 && digits.startsWith("01") ? `88${digits}` : digits;
  const text = template?.trim();
  return text
    ? `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${normalized}`;
}

export function FooterComponent({ publicSettings = null }: FooterComponentProps) {
  const contactPhone = publicSettings?.contact_phone?.trim() ?? "";
  const telDigits = contactPhone.replace(/[^\d+]/g, "");
  const telHref = telDigits ? `tel:${telDigits}` : null;

  const contactWhatsapp = publicSettings?.contact_whatsapp?.trim() ?? "";
  const whatsappHref = contactWhatsapp
    ? buildWhatsAppHref(
        contactWhatsapp,
        publicSettings?.whatsapp_support_template,
      )
    : null;

  const contactEmail = publicSettings?.contact_email?.trim() ?? "";
  const hasContactDetails = Boolean(telHref || whatsappHref || contactEmail);
  const currentYear = new Date().getFullYear();

  return (
    <div className="border-t border-border/80 bg-muted/20 text-foreground">
      {/* Trust strip */}
      <div className="border-b border-border/60 bg-background/60">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <ul
            aria-label="Store guarantees"
            className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
          >
            {TRUST_HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
              <li
                key={title}
                className="flex min-w-0 items-start gap-3 rounded-xl border border-border/60 bg-card/70 p-3.5 sm:p-4"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="size-4.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-xs font-semibold leading-snug text-foreground sm:text-sm">
                    {title}
                  </p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {description}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Main 4-column footer navigation */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Brand & Contact */}
          <div className="min-w-0 space-y-5 lg:col-span-4">
            <div className="space-y-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label={en.brand.name}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-violet-500 via-indigo-500 to-sky-400 text-white shadow-sm ring-1 ring-white/40">
                  <Cpu size={20} strokeWidth={2} aria-hidden="true" />
                </span>
                <span className="leading-none">
                  <span className="block text-lg font-extrabold tracking-tight">
                    <span className="text-foreground">
                      {en.brand.namePrimary}
                    </span>
                    <span className="text-indigo-600 dark:text-indigo-300">
                      {en.brand.nameAccent}
                    </span>
                  </span>
                  <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.32em] text-muted-foreground">
                    {en.brand.location}
                  </span>
                </span>
              </Link>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                {en.brand.tagline}
              </p>
            </div>

            {hasContactDetails ? (
              <div className="flex flex-col items-start gap-1.5">
                {telHref ? (
                  <a href={telHref} className={`${linkClassName} gap-2.5`}>
                    <Phone
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="font-medium text-foreground">
                      {contactPhone}
                    </span>
                  </a>
                ) : null}

                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-600/25 bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-emerald-400/25 dark:text-emerald-300"
                  >
                    <MessageCircle
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>WhatsApp Support</span>
                  </a>
                ) : null}

                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className={`${linkClassName} gap-2.5 break-all`}
                  >
                    <Mail
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span>{contactEmail}</span>
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Shop */}
          <nav
            aria-label="Shop"
            className="min-w-0 space-y-3 lg:col-span-2"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Shop
            </h2>
            <ul className="space-y-0.5">
              {SHOP_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClassName}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Support & Policies */}
          <nav
            aria-label="Support and policies"
            className="min-w-0 space-y-3 lg:col-span-3"
          >
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Support &amp; Policies
            </h2>
            <ul className="space-y-0.5">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClassName}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company & Payment */}
          <div className="min-w-0 space-y-5 lg:col-span-3">
            <nav aria-label="Company" className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Company
              </h2>
              <ul className="space-y-0.5">
                {COMPANY_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkClassName}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Payment
              </p>
              <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-xs">
                <Banknote
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span>Cash on Delivery · BDT ৳</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-border/60 bg-background/40">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            © {currentYear} {en.brand.name}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
            <span>Bangladesh</span>
            <span aria-hidden="true">·</span>
            <span>BDT (৳)</span>
          </p>
        </div>
      </div>
    </div>
  );
}
