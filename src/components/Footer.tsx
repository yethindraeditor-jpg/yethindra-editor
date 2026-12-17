import Link from "next/link";
import { ArrowUp, Film, Lock, Mail, MessageCircle } from "lucide-react";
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
    <footer className="border-t border-white/[0.08] bg-[#181A20] py-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Cinematic Footer Headline Reveal */}
        <div className="border-b border-white/10 pb-12">
          <RevealOnScroll variant="depth">
            <h2 className="font-[family-name:var(--font-montserrat)] text-2xl font-extrabold uppercase tracking-tight text-[#FFFFFF] sm:text-4xl">
              {footer.tagline}
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delayMs={110} variant="depth">
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#FFFFFF] sm:text-sm">
              {footer.supportingTagline}
            </p>
          </RevealOnScroll>
        </div>

        <RevealOnScroll delayMs={150} variant="depth" className="mt-12 grid gap-10 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Film className="h-4 w-4 text-[#FFFFFF]" />
              <span className="font-[family-name:var(--font-montserrat)] text-base font-bold uppercase tracking-[0.12em] text-[#FFFFFF]">
                {brandName}
              </span>
            </div>
            <p className="mt-3 text-sm text-[#A1A1AA]">
              {siteConfig.profession}
            </p>
            <p className="mt-1.5 text-xs text-[#A1A1AA]">
              {siteConfig.ownerName} • {siteConfig.location}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA] md:col-span-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className="transition hover:text-[#FFFFFF]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-[#A1A1AA] transition hover:text-[#FFFFFF]"
            >
              <Lock className="h-3 w-3 text-[#FFFFFF]" />
              Private Studio Access
            </Link>
          </div>

          {/* Social & Direct Contact Links */}
          <div className="space-y-3 md:col-span-3 md:text-right">
            <div className="flex flex-col gap-2 text-xs text-[#A1A1AA] md:items-end">
              <a
                href={contact.primaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#FFFFFF]" />
                <span>
                  {contact.primaryInstagram.role}:{" "}
                  <strong className="text-[#FFFFFF]">
                    {contact.primaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={contact.secondaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#FFFFFF]" />
                <span>
                  {contact.secondaryInstagram.role}:{" "}
                  <strong className="text-[#FFFFFF]">
                    {contact.secondaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
              >
                <Mail className="h-3.5 w-3.5 text-[#FFFFFF]" />
                <span>{contact.email}</span>
              </a>

              {contact.whatsappUrl && (
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#FFFFFF]" />
                  <span>
                    WhatsApp:{" "}
                    <strong className="text-[#FFFFFF]">
                      +91 {contact.whatsappDisplay}
                    </strong>
                  </span>
                </a>
              )}
            </div>
          </div>
        </RevealOnScroll>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#A1A1AA] sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>

          <Link
            href="/#top"
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFFFFF]/50 bg-[#181A20] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#101114]"
          >
            Back to Top
            <ArrowUp className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
