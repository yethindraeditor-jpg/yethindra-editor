"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { siteConfig } from "@/data/portfolio";
import {
  normalizeEmail,
  normalizeFullName,
  validateEmail,
  validateFullName,
  validateRegistrationPassword,
} from "@/lib/validation";

type AuthMode = "register" | "login";

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
}

const STUDIO_HIGHLIGHTS = [
  {
    index: "01",
    title: "Featured Brand Showreel",
    detail: "Full 16:9 studio showcase of pacing, sound design, and colour tone.",
  },
  {
    index: "02",
    title: "Commercial, AI & Social Edits",
    detail: "Curated portfolio across corporate ads, AI visuals, reels, and trailers.",
  },
  {
    index: "03",
    title: "Direct Studio Collaboration",
    detail: "Capabilities overview and direct WhatsApp or email project enquiry.",
  },
];

export function WelcomeAuthGate() {
  const router = useRouter();

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<AuthMode>("register");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setFieldErrors({});
    setFormError("");
    setPassword("");
  };

  const validateClient = (): FieldErrors => {
    const errors: FieldErrors = {};

    if (mode === "register") {
      const nameErr = validateFullName(normalizeFullName(fullName));
      if (nameErr) errors.fullName = nameErr;
    }

    const emailErr = validateEmail(normalizeEmail(email));
    if (emailErr) errors.email = emailErr;

    if (mode === "register") {
      const passErr = validateRegistrationPassword(password);
      if (passErr) errors.password = passErr;
    } else if (!password) {
      errors.password = "Password is required.";
    }

    return errors;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError("");

    const errors = validateClient();
    setFieldErrors(errors);

    if (errors.fullName || errors.email || errors.password) {
      if (errors.fullName) {
        nameRef.current?.focus();
      } else if (errors.email) {
        emailRef.current?.focus();
      } else if (errors.password) {
        passwordRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? {
              fullName: normalizeFullName(fullName),
              email: normalizeEmail(email),
              password,
            }
          : {
              email: normalizeEmail(email),
              password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        field?: keyof FieldErrors;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        const message =
          data?.error || "Authentication failed. Please check your details.";
        setFormError(message);
        if (data?.field) {
          setFieldErrors({ [data.field]: message });
        }
        setSubmitting(false);
        return;
      }

      router.refresh();
    } catch {
      setFormError("Network error while connecting. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="animate-page-enter relative flex min-h-screen flex-col justify-between bg-[#080808] text-white">
      <div className="film-grain pointer-events-none fixed inset-0 opacity-40" />

      {/* Top Minimal Brand Header */}
      <header className="relative z-10 border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <div className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold tracking-[0.12em] text-white sm:text-base">
              {siteConfig.brandName}
            </span>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
              {siteConfig.profession}
            </span>
          </div>

          <Link
            href="/admin/login"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA] transition-colors duration-200 hover:text-white focus:outline-none focus-visible:text-white"
          >
            <Lock className="h-3.5 w-3.5 text-[#477BFF]" />
            <span>Private Studio Access</span>
          </Link>
        </div>
      </header>

      {/* Main Split Welcome + Auth Gate */}
      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 py-12 sm:px-8 lg:py-16">
        <div className="grid w-full items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Welcome */}
          <div className="lg:col-span-6">
            <div className="mb-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
              <span className="h-px w-8 bg-[#477BFF]" />
              <span className="text-white">WELCOME TO THE STUDIO</span>
            </div>

            <h1 className="font-[family-name:var(--font-space-grotesk)] text-4xl font-bold uppercase leading-[1.03] tracking-[-0.025em] text-white sm:text-5xl xl:text-[3.75rem]">
              {siteConfig.hero.headline}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
              Register or sign in to enter the{" "}
              <span className="font-medium text-white">
                {siteConfig.brandName}
              </span>{" "}
              portfolio by{" "}
              <span className="text-white">{siteConfig.ownerName}</span> and
              explore curated showreels, commercial ads, AI visuals, and motion
              work.
            </p>

            <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
              {STUDIO_HIGHLIGHTS.map((item) => (
                <div
                  key={item.index}
                  className="grid gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-semibold tracking-[0.18em] text-[#477BFF] sm:col-span-1">
                    {item.index}
                  </span>
                  <h2 className="font-[family-name:var(--font-space-grotesk)] text-sm font-bold text-white sm:col-span-5">
                    {item.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#A1A1AA] sm:col-span-6">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-2.5 text-xs text-[#A1A1AA]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#477BFF]" />
              <span>
                Visitor accounts use salted password hashing and encrypted
                session cookies.
              </span>
            </div>
          </div>

          {/* Right Auth Form Card */}
          <div className="lg:col-span-6">
            <div className="mx-auto w-full max-w-lg rounded-xl border border-white/12 bg-[#121216] p-6 sm:p-9">
              {/* Mode Tabs */}
              <div
                role="tablist"
                aria-label="Account access mode"
                className="grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-[#080808] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "register"}
                  onClick={() => switchMode("register")}
                  className={`rounded-md py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                    mode === "register"
                      ? "bg-[#477BFF] text-white"
                      : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  New Visitor
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "login"}
                  onClick={() => switchMode("login")}
                  className={`rounded-md py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-all duration-200 ${
                    mode === "login"
                      ? "bg-[#477BFF] text-white"
                      : "text-[#A1A1AA] hover:text-white"
                  }`}
                >
                  Returning Login
                </button>
              </div>

              <div className="mt-7 border-b border-white/10 pb-5">
                <h2 className="font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                  {mode === "register"
                    ? "Register to Explore Portfolio"
                    : "Sign In to Your Account"}
                </h2>
                <p className="mt-1.5 text-sm text-[#A1A1AA]">
                  {mode === "register"
                    ? "Create your visitor access pass in seconds."
                    : "Welcome back. Enter your email and password to continue."}
                </p>
              </div>

              <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
                {mode === "register" && (
                  <div>
                    <label
                      htmlFor="auth-full-name"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                    >
                      Full Name <span className="text-[#477BFF]">*</span>
                    </label>
                    <input
                      ref={nameRef}
                      id="auth-full-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={
                        fieldErrors.fullName ? "auth-fullname-error" : undefined
                      }
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (fieldErrors.fullName) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            fullName: undefined,
                          }));
                        }
                      }}
                      placeholder="Enter your full name"
                      className={`mt-2 w-full rounded-lg border bg-[#080808] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.fullName
                          ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                          : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p
                        id="auth-fullname-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-rose-400"
                      >
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                  >
                    Email Address <span className="text-[#477BFF]">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "auth-email-error" : undefined
                    }
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          email: undefined,
                        }));
                      }
                    }}
                    placeholder="you@example.com"
                    className={`mt-2 w-full rounded-lg border bg-[#080808] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                      fieldErrors.email
                        ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                        : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                    }`}
                  />
                  {fieldErrors.email && (
                    <p
                      id="auth-email-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-400"
                    >
                      {fieldErrors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                  >
                    Password <span className="text-[#477BFF]">*</span>
                  </label>
                  <div className="relative mt-2">
                    <input
                      ref={passwordRef}
                      id="auth-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        mode === "register" ? "new-password" : "current-password"
                      }
                      required
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={
                        fieldErrors.password
                          ? "auth-password-error"
                          : mode === "register"
                            ? "auth-password-hint"
                            : undefined
                      }
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            password: undefined,
                          }));
                        }
                      }}
                      placeholder={
                        mode === "register"
                          ? "Create a strong password"
                          : "Enter your password"
                      }
                      className={`w-full rounded-lg border bg-[#080808] py-3.5 pr-11 pl-4 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.password
                          ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                          : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A1A1AA] transition hover:text-white"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {fieldErrors.password ? (
                    <p
                      id="auth-password-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-400"
                    >
                      {fieldErrors.password}
                    </p>
                  ) : (
                    mode === "register" && (
                      <p
                        id="auth-password-hint"
                        className="mt-1.5 text-xs text-[#A1A1AA]"
                      >
                        Minimum 8 characters with at least one letter and one
                        number.
                      </p>
                    )
                  )}
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-rose-500/45 bg-[#080808] p-3.5 text-sm text-[#C5C7CE]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#477BFF] px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-all duration-200 hover:bg-[#5A89FF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {mode === "register" ? (
                    <>
                      <UserCheck className="h-4 w-4" />
                      {submitting
                        ? "Creating Account..."
                        : "Register & Enter Portfolio"}
                    </>
                  ) : (
                    <>
                      <ArrowRight className="h-4 w-4" />
                      {submitting
                        ? "Signing In..."
                        : "Login & Enter Portfolio"}
                    </>
                  )}
                </button>
              </form>

              <p className="mt-6 text-center text-xs text-[#A1A1AA]">
                {mode === "register" ? (
                  <>
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-semibold text-[#477BFF] transition hover:text-white"
                    >
                      Sign in here
                    </button>
                  </>
                ) : (
                  <>
                    First time visiting?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-semibold text-[#477BFF] transition hover:text-white"
                    >
                      Register for access
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 border-t border-white/[0.08]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-5 py-5 text-xs text-[#A1A1AA] sm:flex-row sm:items-center sm:px-8">
          <span>
            {siteConfig.ownerName} • {siteConfig.location}
          </span>
          <span>{siteConfig.footer.copyright}</span>
        </div>
      </footer>
    </div>
  );
}
