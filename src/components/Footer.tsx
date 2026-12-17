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
    <footer className="border-t border-white/[0.08] bg-[#250D16] py-16">
      <RevealOnScroll className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Memorable Editorial Statement */}
        <div className="border-b border-white/10 pb-12">
          <h2 className="font-[family-name:var(--font-montserrat)] text-2xl font-extrabold uppercase tracking-tight text-[#F4EEE7] sm:text-4xl">
            {footer.tagline}
          </h2>
          <p className="mt-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#D6A6B0] sm:text-sm">
            {footer.supportingTagline}
          </p>
        </div>

        <div className="mt-12 grid gap-10 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Film className="h-4 w-4 text-[#B7838F]" />
              <span className="font-[family-name:var(--font-montserrat)] text-base font-bold uppercase tracking-[0.12em] text-[#F4EEE7]">
                {brandName}
              </span>
            </div>
            <p className="mt-3 text-sm text-[#C9B9B0]">
              {siteConfig.profession}
            </p>
            <p className="mt-1.5 text-xs text-[#C9B9B0]">
              {siteConfig.ownerName} • {siteConfig.location}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#C9B9B0] md:col-span-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className="transition hover:text-[#D6A6B0]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-[#C9B9B0] transition hover:text-[#D6A6B0]"
            >
              <Lock className="h-3 w-3 text-[#B7838F]" />
              Private Studio Access
            </Link>
          </div>

          {/* Social & Direct Contact Links */}
          <div className="space-y-3 md:col-span-3 md:text-right">
            <div className="flex flex-col gap-2 text-xs text-[#C9B9B0] md:items-end">
              <a
                href={contact.primaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#D6A6B0]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#D6A6B0]" />
                <span>
                  {contact.primaryInstagram.role}:{" "}
                  <strong className="text-[#F4EEE7]">
                    {contact.primaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={contact.secondaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#D6A6B0]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#B7838F]" />
                <span>
                  {contact.secondaryInstagram.role}:{" "}
                  <strong className="text-[#F4EEE7]">
                    {contact.secondaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 transition hover:text-[#D6A6B0]"
              >
                <Mail className="h-3.5 w-3.5 text-[#B7838F]" />
                <span>{contact.email}</span>
              </a>

              {contact.whatsappUrl && (
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-[#D6A6B0]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#B7838F]" />
                  <span>
                    WhatsApp:{" "}
                    <strong className="text-[#F4EEE7]">
                      +91 {contact.whatsappDisplay}
                    </strong>
                  </span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#C9B9B0] sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>

          <Link
            href="/#top"
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7838F]/50 bg-[#32131E] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#F4EEE7] transition hover:border-[#D6A6B0] hover:bg-[#B7838F] hover:text-[#250D16]"
          >
            Back to Top
            <ArrowUp className="h-3 w-3" />
          </Link>
        </div>
      </RevealOnScroll>
    </footer>
  );
}
