"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/data/portfolio";

interface AdminLoginGateProps {
  adminEmail: string;
}

export function AdminLoginGate({ adminEmail }: AdminLoginGateProps) {
  const router = useRouter();
  const [email, setEmail] = useState(adminEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setError("Admin email and password are required.");
      return;
    }

    if (trimmedEmail !== adminEmail.toLowerCase()) {
      setError("Access restricted to the website owner account only.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        user?: { role?: string };
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || data.user?.role !== "admin") {
        setError(data?.error || "Invalid administrator credentials.");
        setSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error while verifying administrator credentials.");
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-page-enter flex min-h-screen flex-col justify-between bg-[#080808] text-white">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold tracking-[0.12em] text-white sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#477BFF]">
              Admin Studio Console
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#121216] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12">
        <div className="w-full rounded-xl border border-white/12 bg-[#121216] p-7 sm:p-9">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#477BFF]/45 bg-[#477BFF]/12 text-[#477BFF]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#477BFF]">
                Owner Access Only
              </p>
              <h1 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#A1A1AA]">
            Sign in with your administrator email (
            <span className="text-white">{adminEmail}</span>) to manage portfolio
            videos, images, services, and website content.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#080808] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 focus:border-[#477BFF] focus:outline-none focus:ring-1 focus:ring-[#477BFF]/40"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
              >
                Admin Password
              </label>
              <div className="relative mt-2">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  placeholder="Enter administrator password"
                  className="w-full rounded-lg border border-white/15 bg-[#080808] py-3.5 pr-11 pl-4 text-sm text-white placeholder:text-[#A1A1AA]/60 focus:border-[#477BFF] focus:outline-none focus:ring-1 focus:ring-[#477BFF]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-rose-500/45 bg-[#080808] p-3.5 text-sm text-[#C5C7CE]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#477BFF] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#5A89FF] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Verifying..." : "Enter Admin Dashboard"}
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-white/[0.08] py-4 text-center text-xs text-[#A1A1AA]">
        Protected server-side authentication • No public admin registration
      </footer>
    </div>
  );
}
