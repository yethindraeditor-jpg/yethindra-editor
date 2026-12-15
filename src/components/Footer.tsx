import Link from "next/link";
import { ArrowUp, Film, Mail, MessageCircle } from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import { siteConfig } from "@/data/portfolio";

export function Footer() {
  const { brandName, contact, footer, navLinks } = siteConfig;

  return (
    <footer className="border-t border-white/10 bg-[#050507] py-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5">
              <Film className="h-4 w-4 text-[#d4a853]" />
              <span className="font-[family-name:var(--font-syne)] text-base font-bold tracking-[0.14em] text-white">
                {brandName}
              </span>
            </div>
            <p className="mt-2.5 text-sm font-medium text-zinc-300">
              {footer.tagline}
            </p>
            <p className="mt-2 font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-500">
              {siteConfig.ownerName} • {siteConfig.location}
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs uppercase tracking-[0.14em] text-zinc-400 md:col-span-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className="transition hover:text-[#f2cf84]"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Social & Email Links */}
          <div className="space-y-3 md:col-span-3 md:text-right">
            <div className="flex flex-col gap-2 font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-300 md:items-end">
              <a
                href={contact.primaryInstagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 transition hover:text-[#f2cf84]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-[#d4a853]" />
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
                className="inline-flex items-center gap-2 transition hover:text-[#f2cf84]"
              >
                <InstagramIcon className="h-3.5 w-3.5 text-zinc-400" />
                <span>
                  {contact.secondaryInstagram.role}:{" "}
                  <strong className="text-white">
                    {contact.secondaryInstagram.handle}
                  </strong>
                </span>
              </a>

              <a
                href={`mailto:${contact.email}`}
                className="inline-flex items-center gap-2 transition hover:text-[#f2cf84]"
              >
                <Mail className="h-3.5 w-3.5 text-[#d4a853]" />
                <span>{contact.email}</span>
              </a>

              {contact.whatsappUrl && (
                <a
                  href={contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition hover:text-emerald-300"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-emerald-400" />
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

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <p>{footer.copyright}</p>

          <Link
            href="/#top"
            aria-label="Back to top"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a853]/35 bg-[#d4a853]/10 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#f2cf84] transition hover:bg-[#d4a853] hover:text-[#060608]"
          >
            Top
            <ArrowUp className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
