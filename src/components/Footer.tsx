import Link from "next/link";
import { ArrowUp, Film, Lock, Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import { BlurRevealText } from "./BlurRevealText";
import { RevealOnScroll } from "./RevealOnScroll";

interface FooterProps {
  config?: SiteConfig;
}

export function Footer({ config }: FooterProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const { brandName, contact, footer, navLinks } = siteConfig;

  return (
    <footer className="border-t border-white/15">
      {/* Upper Editorial Statement Band */}
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="border-b-2 border-white/20 pb-10">
          <BlurRevealText
            as="h2"
            text={footer.tagline}
            className="font-[family-name:var(--font-editorial)] text-2xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-4xl"
          />
          <RevealOnScroll delayMs={110} variant="blur">
            <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2] sm:text-sm">
              {footer.supportingTagline}
            </p>
          </RevealOnScroll>
        </div>

        <RevealOnScroll
          delayMs={150}
          variant="blur"
          className="mt-10 grid gap-8 md:grid-cols-12 md:items-start"
        >
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Film className="h-4 w-4 text-[#EEEEE6]" />
              <span className="font-[family-name:var(--font-editorial)] text-lg uppercase tracking-[0.12em] text-[#EEEEE6]">
                {brandName}
              </span>
            </div>
            <p className="mt-2 text-sm text-[#D4D2CE]">
              {siteConfig.profession}
            </p>
            <p className="mt-1 text-xs text-[#C7C5C2]">
              {siteConfig.ownerName} • {siteConfig.location}
            </p>
          </div>

          {/* Direct Links Column */}
          <div className="space-y-2.5 md:col-span-7 md:text-right">
            <div className="flex flex-col gap-2 text-xs text-[#D4D2CE] md:items-end">
              <a
                href={contact.primaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#EEEEE6]" />
                <span>
                  {contact.primaryInstagram.role}:{" "}
                  <strong className="text-[#EEEEE6]">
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
                <InstagramIcon className="h-3.5 w-3.5 text-[#EEEEE6]" />
                <span>
                  {contact.secondaryInstagram.role}:{" "}
                  <strong className="text-[#EEEEE6]">
                    {contact.secondaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
              >
                <Mail className="h-3.5 w-3.5 text-[#EEEEE6]" />
                <span>{contact.email}</span>
              </a>

              {contact.whatsappUrl && (
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#FFFFFF]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#EEEEE6]" />
                  <span>
                    WhatsApp:{" "}
                    <strong className="text-[#EEEEE6]">
                      +91 {contact.whatsappDisplay}
                    </strong>
                  </span>
                </a>
              )}
            </div>
          </div>
        </RevealOnScroll>
      </div>

      {/* Reference Bottom Solid Black Utility Bar (#000000 with rounded pill buttons) */}
      <div className="bg-[#000000] px-5 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className="rounded-full px-3 py-1 font-sans text-xs font-semibold text-[#FFFFFF] transition-colors duration-200 hover:bg-white/10"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-semibold text-[#ABA9A8] transition-colors duration-200 hover:bg-white/10 hover:text-[#FFFFFF]"
            >
              <Lock className="h-3 w-3" />
              Private Studio Access
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#ABA9A8]">{footer.copyright}</span>
            <Link
              href="/#top"
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 font-sans text-xs font-semibold text-[#FFFFFF] transition hover:bg-[#EEEEE6] hover:text-[#000000]"
            >
              Back to Top
              <ArrowUp className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
