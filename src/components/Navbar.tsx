"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, LogOut, Menu, Shield, X } from "lucide-react";
import { siteConfig as defaultSiteConfig, type SiteConfig } from "@/data/portfolio";
import type { AuthSessionUser } from "@/lib/auth";
import { useStudioAudio } from "./AudioSystem";

interface NavbarProps {
  visitor?: AuthSessionUser | null;
  config?: SiteConfig;
}

export function Navbar({ visitor, config }: NavbarProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const router = useRouter();
  const { playSfx } = useStudioAudio();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("#top");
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
          ? "border-b border-white/10 bg-[#250D16]/94 py-3.5 shadow-[0_12px_36px_rgba(12,3,7,0.55)] backdrop-blur-xl"
          : "bg-[#250D16]/80 py-5 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/#top"
          onClick={() => playSfx("click")}
          className="group flex items-center focus:outline-none"
          aria-label={siteConfig.brandName}
        >
          <span className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-montserrat)] text-sm font-bold uppercase tracking-[0.12em] text-[#F4EEE7] transition-colors duration-200 group-hover:text-[#D6A6B0] sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.18em] text-[#C9B9B0]">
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
                onClick={() => playSfx("click")}
                className={`relative py-1 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-[#B7838F] after:transition-transform after:duration-300 ${
                  isActive
                    ? "text-[#F4EEE7] after:scale-x-100"
                    : "text-[#C9B9B0] after:scale-x-0 hover:text-[#D6A6B0] hover:after:scale-x-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <Link
            href="/admin/login"
            onClick={() => playSfx("click")}
            data-magnetic
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#B7838F]/40 bg-[#32131E] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#C9B9B0] transition-all duration-200 hover:border-[#D6A6B0] hover:bg-[#461827] hover:text-[#F4EEE7]"
          >
            <Lock className="h-3 w-3 text-[#B7838F]" />
            <span>Private Studio Access</span>
          </Link>

          {visitor?.role === "admin" && (
            <>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#D6A6B0]/55 bg-[#461827] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#F4EEE7] transition hover:bg-[#B7838F] hover:text-[#250D16]"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Admin</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title={`Signed in as ${visitor.email}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#32131E] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7] disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5 text-[#B7838F]" />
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#32131E] text-[#F4EEE7] transition hover:border-[#D6A6B0] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="animate-page-enter fixed inset-0 top-[68px] z-40 flex flex-col justify-between overflow-y-auto bg-[#250D16]/98 px-6 py-8 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-4">
            {siteConfig.navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => {
                  playSfx("click");
                  setMobileOpen(false);
                }}
                className="flex items-baseline justify-between border-b border-white/10 pb-3.5 text-lg font-semibold tracking-wide text-[#F4EEE7] transition hover:text-[#D6A6B0]"
              >
                <span className="font-[family-name:var(--font-montserrat)] text-xl font-bold">
                  {link.label}
                </span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium text-[#C9B9B0]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-3 pt-6">
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-lg bg-[#B7838F] py-3.5 text-center font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#250D16] transition hover:bg-[#D6A6B0]"
            >
              Let&apos;s Work Together
            </Link>

            <Link
              href="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-lg border border-[#B7838F]/40 bg-[#32131E] py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
            >
              <Lock className="h-3.5 w-3.5 text-[#B7838F]" />
              Private Studio Access
            </Link>

            {visitor?.role === "admin" && (
              <>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#D6A6B0]/50 bg-[#461827] py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#F4EEE7]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Open Admin Dashboard
                </Link>

                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/12 bg-[#32131E] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#F4EEE7]">
                      {visitor.fullName}
                    </p>
                    <p className="truncate text-[11px] text-[#C9B9B0]">
                      {visitor.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 bg-[#250D16] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.12em] text-[#F4EEE7] transition hover:border-[#D6A6B0]"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[#B7838F]" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
