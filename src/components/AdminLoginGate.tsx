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
    <div className="animate-page-enter flex min-h-screen flex-col justify-between bg-[#250D16] text-[#F4EEE7]">
      <header className="border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-montserrat)] text-sm font-bold uppercase tracking-[0.12em] text-[#F4EEE7] sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-1 font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.18em] text-[#D6A6B0]">
              Admin Studio Console
            </span>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#32131E] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#C9B9B0] transition hover:border-[#D6A6B0] hover:text-[#F4EEE7]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Portfolio
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-5 py-12">
        <div className="w-full rounded-xl border border-white/12 bg-[#32131E] p-7 sm:p-9">
          <div className="flex items-center gap-3 border-b border-white/10 pb-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#B7838F]/50 bg-[#461827] text-[#D6A6B0]">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.18em] text-[#D6A6B0]">
                Owner Access Only
              </p>
              <h1 className="font-[family-name:var(--font-montserrat)] text-2xl font-bold text-[#F4EEE7]">
                Admin Sign In
              </h1>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#C9B9B0]">
            Sign in with your administrator email (
            <span className="text-[#F4EEE7]">{adminEmail}</span>) to manage
            portfolio videos, images, services, and website content.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#F4EEE7]"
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
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#250D16] px-4 py-3.5 text-sm text-[#F4EEE7] placeholder:text-[#C9B9B0]/60 focus:border-[#D6A6B0] focus:outline-none focus:ring-1 focus:ring-[#B7838F]/45"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#F4EEE7]"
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
                  className="w-full rounded-lg border border-white/15 bg-[#250D16] py-3.5 pr-11 pl-4 text-sm text-[#F4EEE7] placeholder:text-[#C9B9B0]/60 focus:border-[#D6A6B0] focus:outline-none focus:ring-1 focus:ring-[#B7838F]/45"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#C9B9B0] transition hover:text-[#F4EEE7]"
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
                className="flex items-start gap-2.5 rounded-lg border border-[#D6A6B0]/55 bg-[#250D16] p-3.5 text-sm text-[#F4EEE7]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D6A6B0]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#B7838F] px-6 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.16em] text-[#250D16] transition hover:bg-[#D6A6B0] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Verifying..." : "Enter Admin Dashboard"}
            </button>
          </form>
        </div>
      </main>

      <footer className="border-t border-white/[0.08] py-4 font-[family-name:var(--font-space-grotesk)] text-center text-xs text-[#C9B9B0]">
        Protected server-side authentication • No public admin registration
      </footer>
    </div>
  );
}
