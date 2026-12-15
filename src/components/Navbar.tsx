"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Film, Menu, X } from "lucide-react";
import { siteConfig } from "@/data/portfolio";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-[#060608]/88 py-3.5 backdrop-blur-xl"
          : "bg-gradient-to-b from-[#060608]/85 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/#top"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label={siteConfig.brandName}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#d4a853]/40 bg-[#111116] text-[#d4a853] transition-transform duration-300 group-hover:scale-105 group-hover:border-[#d4a853]">
            <Film className="h-4 w-4" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-syne)] text-sm font-bold tracking-[0.14em] text-white sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              Visual Creator
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.href}
              href={`/${link.href}`}
              className="text-[11px] font-medium uppercase tracking-[0.16em] text-zinc-300 transition-colors duration-200 hover:text-[#f2cf84]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/#contact"
            className="rounded-full border border-[#d4a853]/60 bg-[#d4a853]/10 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#f2cf84] transition-all duration-300 hover:bg-[#d4a853] hover:text-[#060608]"
          >
            Hire Me
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition hover:border-[#d4a853]/60 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 top-[68px] z-40 flex flex-col justify-between overflow-y-auto bg-[#060608]/98 px-6 py-8 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-4">
            {siteConfig.navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between border-b border-white/10 pb-3.5 text-lg font-semibold tracking-wide text-white transition hover:text-[#f2cf84]"
              >
                <span className="font-[family-name:var(--font-syne)]">
                  {link.label}
                </span>
                <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-500">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-4 pt-6">
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-full bg-[#d4a853] py-3.5 text-center text-xs font-bold uppercase tracking-[0.18em] text-[#060608]"
            >
              Let&apos;s Work Together
            </Link>
            <p className="text-center font-[family-name:var(--font-jetbrains-mono)] text-xs text-zinc-500">
              {siteConfig.location} • {siteConfig.workPreference}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
