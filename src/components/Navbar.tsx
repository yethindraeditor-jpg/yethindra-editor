"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Shield, X } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import type { AuthSessionUser } from "@/lib/auth";

interface NavbarProps {
  visitor?: AuthSessionUser | null;
  config?: SiteConfig;
}

export function Navbar({ visitor, config }: NavbarProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = (config ?? defaultSiteConfig).navLinks
      .map((l) => l.href.replace(/^#/, ""))
      .filter(Boolean);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              Math.abs(a.boundingClientRect.top) -
              Math.abs(b.boundingClientRect.top)
          );
        if (visible[0]?.target.id) {
          setActiveHash(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.2, 0.5] }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [config]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Proceed to redirect even if network request fails
    }
    setMobileOpen(false);
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out ${
        scrolled
          ? "border-b border-white/10 bg-[#080808]/92 py-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.45)] backdrop-blur-xl"
          : "bg-[#080808]/75 py-5 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/#top"
          className="group flex items-center focus:outline-none"
          aria-label={siteConfig.brandName}
        >
          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold tracking-[0.1em] text-white transition-colors duration-200 group-hover:text-[#477BFF] sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
              Visual Creator
            </span>
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {siteConfig.navLinks.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <Link
                key={link.href}
                href={`/${link.href}`}
                className={`relative py-1 text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-[#477BFF] after:transition-transform after:duration-300 ${
                  isActive
                    ? "text-white after:scale-x-100"
                    : "text-[#C5C7CE] after:scale-x-0 hover:text-white hover:after:scale-x-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/#contact"
            className="rounded-lg border border-[#477BFF]/60 bg-[#477BFF]/15 px-5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-300 hover:bg-[#477BFF]"
          >
            Hire Me
          </Link>

          {visitor?.role === "admin" && (
            <>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#477BFF]/50 bg-[#121216] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#477BFF] transition hover:bg-[#477BFF] hover:text-white"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title={`Signed in as ${visitor.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#121216] px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#C5C7CE] transition hover:border-[#477BFF]/60 hover:text-white disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5 text-[#477BFF]" />
                <span>{loggingOut ? "Exiting..." : "Logout"}</span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#121216] text-white transition hover:border-[#477BFF]/60 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="animate-page-enter fixed inset-0 top-[68px] z-40 flex flex-col justify-between overflow-y-auto bg-[#080808]/98 px-6 py-8 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-4">
            {siteConfig.navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between border-b border-white/10 pb-3.5 text-lg font-semibold tracking-wide text-white transition hover:text-[#477BFF]"
              >
                <span className="font-[family-name:var(--font-space-grotesk)]">
                  {link.label}
                </span>
                <span className="text-xs font-medium text-[#A1A1AA]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-4 pt-6">
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-lg bg-[#477BFF] py-3.5 text-center text-xs font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#5B89FF]"
            >
              Let&apos;s Work Together
            </Link>

            {visitor?.role === "admin" && (
              <>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#477BFF]/50 bg-[#121216] py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#477BFF]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Open Admin Dashboard
                </Link>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#121216] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-white">
                      {visitor.fullName}
                    </p>
                    <p className="truncate text-[11px] text-[#A1A1AA]">
                      {visitor.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#080808] px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:border-[#477BFF]"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[#477BFF]" />
                    Logout
                  </button>
                </div>
              </>
            )}

            <p className="text-center text-xs text-[#A1A1AA]">
              {siteConfig.location} • {siteConfig.workPreference}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
