import Link from "next/link";
import { ArrowUp, Film, Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface FooterProps {
  config?: SiteConfig;
}

export function Footer({ config }: FooterProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const { brandName, contact, footer, navLinks } = siteConfig;

  return (
    <footer className="border-t border-white/[0.08] bg-[#080808] py-14">
      <RevealOnScroll className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Film className="h-4 w-4 text-[#477BFF]" />
              <span className="font-[family-name:var(--font-space-grotesk)] text-base font-bold tracking-[0.12em] text-white">
                {brandName}
              </span>
            </div>
            <p className="mt-2.5 text-sm font-medium text-[#C5C7CE]">
              {footer.tagline}
            </p>
            <p className="mt-2 text-xs text-[#A1A1AA]">
              {siteConfig.ownerName} • {siteConfig.location}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA] md:col-span-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className="transition hover:text-[#477BFF]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Social & Email Links */}
          <div className="space-y-3 md:col-span-3 md:text-right">
            <div className="flex flex-col gap-2 text-xs text-[#C5C7CE] md:items-end">
              <a
                href={contact.primaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#477BFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#477BFF]" />
                <span>
                  {contact.primaryInstagram.role}:{" "}
                  <strong className="text-white">
                    {contact.primaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={contact.secondaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#477BFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#A1A1AA]" />
                <span>
                  {contact.secondaryInstagram.role}:{" "}
                  <strong className="text-white">
                    {contact.secondaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 transition hover:text-[#477BFF]"
              >
                <Mail className="h-3.5 w-3.5 text-[#477BFF]" />
                <span>{contact.email}</span>
              </a>

              {contact.whatsappUrl && (
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#477BFF]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#477BFF]" />
                  <span>
                    WhatsApp:{" "}
                    <strong className="text-white">
                      {contact.whatsappDisplay}
                    </strong>
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>

          <Link
            href="/#top"
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#477BFF]/45 bg-[#477BFF]/12 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#477BFF]"
          >
            Top
            <ArrowUp className="h-3 w-3" />
          </Link>
        </div>
      </RevealOnScroll>
    </footer>
  );
}
