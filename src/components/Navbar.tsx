"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Lock, LogOut, Menu, Shield, X } from "lucide-react";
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
    const onScroll = () => setScrolled(window.scrollY > 24);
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
      // Proceed even if network error
    }
    setMobileOpen(false);
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      {/* Floating Rounded Studio Pill Navigation Bar */}
      <div
        className={`pointer-events-auto mx-auto flex max-w-7xl items-center justify-between rounded-full border px-4 transition-all duration-300 ease-out sm:px-6 ${
          scrolled
            ? "border-[#EEEEE6]/20 bg-[#000000]/90 py-2.5 shadow-[0_16px_44px_rgba(0,0,0,0.7)] backdrop-blur-xl"
            : "border-white/15 bg-[#000000]/65 py-3 shadow-[0_10px_32px_rgba(0,0,0,0.45)] backdrop-blur-lg"
        }`}
      >
        <Link
          href="/#top"
          onClick={() => playSfx("whoosh")}
          className="group flex items-center gap-2.5 focus:outline-none"
          aria-label={siteConfig.brandName}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#EEEEE6] transition-transform duration-300 group-hover:scale-125" />
          <span className="font-[family-name:var(--font-editorial)] text-sm font-normal uppercase tracking-[0.14em] text-[#EEEEE6] sm:text-base">
            {siteConfig.brandName}
          </span>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden items-center gap-1 xl:gap-2 lg:flex"
        >
          {siteConfig.navLinks.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => playSfx("whoosh")}
                className={`rounded-full px-3 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.12em] transition-all duration-200 hover:-translate-y-px ${
                  isActive
                    ? "bg-[#EEEEE6] text-[#000000]"
                    : "text-[#D4D2CE] hover:bg-white/[0.1] hover:text-[#EEEEE6]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/#contact"
            onClick={() => playSfx("click")}
            data-magnetic
            className="inline-flex items-center gap-1.5 rounded-full bg-[#EEEEE6] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-[11px] font-semibold uppercase tracking-[0.12em] text-[#000000] transition-all duration-200 hover:bg-[#FFFFFF]"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          <Link
            href="/admin/login"
            onClick={() => playSfx("click")}
            data-magnetic
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#000000]/75 px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#D4D2CE] transition-all duration-200 hover:border-[#EEEEE6]/60 hover:text-[#EEEEE6]"
          >
            <Lock className="h-3 w-3" />
            <span>Private Studio Access</span>
          </Link>

          {visitor?.role === "admin" && (
            <>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-[#101114] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:bg-[#FFFFFF] hover:text-[#101114]"
              >
                <Shield className="h-3 w-3" />
                <span>Admin</span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title={`Signed in as ${visitor.email}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101114] px-3 py-2 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-white/45 hover:text-[#FFFFFF] disabled:opacity-60"
              >
                <LogOut className="h-3 w-3" />
                <span>{loggingOut ? "..." : "Logout"}</span>
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#101114] text-[#FFFFFF] transition hover:border-white/45 lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="reference-canvas animate-page-enter pointer-events-auto fixed inset-0 top-[68px] z-40 flex flex-col justify-between overflow-y-auto px-6 py-8 backdrop-blur-2xl lg:hidden">
          <div className="flex flex-col gap-3.5">
            {siteConfig.navLinks.map((link, idx) => (
              <Link
                key={link.href}
                href={`/${link.href}`}
                onClick={() => {
                  playSfx("whoosh");
                  setMobileOpen(false);
                }}
                className="flex items-baseline justify-between border-b border-white/10 pb-3.5 text-lg font-bold tracking-wide text-[#FFFFFF] transition hover:text-[#A1A1AA]"
              >
                <span className="font-[family-name:var(--font-montserrat)] text-xl">
                  {link.label}
                </span>
                <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium text-[#A1A1AA]">
                  0{idx + 1}
                </span>
              </Link>
            ))}
          </div>

          <div className="space-y-3 pt-6">
            <Link
              href="/#contact"
              onClick={() => setMobileOpen(false)}
              className="block w-full rounded-full bg-[#FFFFFF] py-3.5 text-center font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#101114] transition hover:bg-[#E4E4E7]"
            >
              Start a Project
            </Link>

            <Link
              href="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-[#181A20] py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.14em] text-[#A1A1AA] transition hover:border-white/45 hover:text-[#FFFFFF]"
            >
              <Lock className="h-3.5 w-3.5" />
              Private Studio Access
            </Link>

            {visitor?.role === "admin" && (
              <>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-white/30 bg-[#181A20] py-3 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF]"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Open Admin Dashboard
                </Link>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-[#181A20] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#FFFFFF]">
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
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-[#101114] px-3.5 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.12em] text-[#FFFFFF]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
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
