"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { InstagramIcon } from "./BrandIcons";
import {
  pricingData,
  projectCategories,
  siteConfig,
} from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface ContactSectionProps {
  selectedService: string;
  onSelectService: (service: string) => void;
}

export function ContactSection({
  selectedService,
  onSelectService,
}: ContactSectionProps) {
  const { contact, brandName, ownerName } = siteConfig;

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState(contact.budgetRanges[1]);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [submitState, setSubmitState] = useState<
    "idle" | "submitting" | "sent" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");

  const cleanWhatsappDigits = contact.whatsappNumber.replace(/\D/g, "");
  const hasRealWhatsapp =
    !contact.isWhatsappPlaceholder && cleanWhatsappDigits.length >= 8;

  const hasEndpoint = contact.formEndpoint.trim().length > 0;

  const buildBriefText = () => {
    return [
      `Project Enquiry for ${brandName} (${ownerName})`,
      `----------------------------------------`,
      `Client Name: ${clientName.trim() || "Not provided"}`,
      `Email Address: ${clientEmail.trim() || "Not provided"}`,
      `Project Type: ${selectedService}`,
      `Budget Range: ${budgetRange}`,
      ``,
      `Project Description:`,
      projectDescription.trim() || "Not provided",
    ].join("\n");
  };

  const mailtoUrl = `mailto:${contact.email}?subject=${encodeURIComponent(
    `Project Enquiry (${selectedService}) — ${clientName.trim() || brandName}`
  )}&body=${encodeURIComponent(buildBriefText())}`;

  const whatsappDirectUrl =
    contact.whatsappUrl || `https://wa.me/${cleanWhatsappDigits}`;

  const whatsappUrl = hasRealWhatsapp
    ? `${whatsappDirectUrl}?text=${encodeURIComponent(buildBriefText())}`
    : undefined;

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(buildBriefText());
      setCopiedBrief(true);
      setTimeout(() => setCopiedBrief(false), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitMessage("");

    if (!clientName.trim() || !clientEmail.trim() || !projectDescription.trim()) {
      setSubmitState("error");
      setSubmitMessage(
        "Please fill in your name, email address, and project description."
      );
      return;
    }

    // Real submission when Formspree / Web3Forms endpoint is configured
    if (hasEndpoint) {
      try {
        setSubmitState("submitting");
        const res = await fetch(contact.formEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: clientName.trim(),
            email: clientEmail.trim(),
            projectType: selectedService,
            budgetRange,
            description: projectDescription.trim(),
          }),
        });

        if (!res.ok) {
          throw new Error(`Submission returned status ${res.status}`);
        }

        setSubmitState("sent");
        setSubmitMessage(
          "Your project enquiry was delivered. Yethindra will respond to your email soon."
        );
        setClientName("");
        setClientEmail("");
        setProjectDescription("");
      } catch {
        setSubmitState("error");
        setSubmitMessage(
          `Direct form delivery failed. Please use "Open in Email App" below to send directly to ${contact.email}.`
        );
      }
      return;
    }

    // Honest mailto handoff when no server endpoint is connected yet (no fake server submission)
    setSubmitState("sent");
    setSubmitMessage(
      `Enquiry brief prepared! Opening your email client for ${contact.email} — you can also send directly on WhatsApp or copy the brief.`
    );
    window.location.href = mailtoUrl;
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/10 bg-[#060608] py-24 sm:py-32"
    >
      <div className="pointer-events-none absolute right-0 top-1/4 h-96 w-96 rounded-full bg-[#d4a853]/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Direct Channels */}
          <RevealOnScroll className="lg:col-span-5">
            <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.22em] text-[#f2cf84]">
              {contact.eyebrow}
            </span>
            <h2 className="mt-3 font-[family-name:var(--font-syne)] text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              {contact.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-300">
              {contact.subtitle}
            </p>

            {/* Brand & Owner Card */}
            <div className="mt-7 rounded-2xl border border-white/10 bg-[#111116] p-5">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-[#f2cf84]">
                {brandName}
              </p>
              <p className="mt-1 font-[family-name:var(--font-syne)] text-lg font-bold text-white">
                {ownerName}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                {siteConfig.profession} • {siteConfig.location}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              {/* Email Button Card */}
              <div className="rounded-2xl border border-white/10 bg-[#111116] p-5 transition hover:border-[#d4a853]/45">
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-4"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d4a853]/30 bg-[#d4a853]/10 text-[#f2cf84]">
                    <Mail className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                      Send Email
                    </p>
                    <p className="break-all text-sm font-semibold text-white sm:text-base">
                      {contact.email}
                    </p>
                  </div>
                </a>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
                  <a
                    href={`mailto:${contact.email}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a853]/40 bg-[#d4a853]/10 px-4 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-[0.1em] text-[#f2cf84] transition hover:bg-[#d4a853] hover:text-[#060608]"
                  >
                    <Mail className="h-3 w-3" />
                    Send Email
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-zinc-300 transition hover:border-[#d4a853] hover:text-white"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* WhatsApp Direct Button */}
              {hasRealWhatsapp ? (
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.08] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-500/15"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-[#060608]">
                      <MessageCircle className="h-6 w-6" />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-syne)] text-base font-bold text-white">
                        Chat on WhatsApp
                      </p>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs text-emerald-300">
                        WhatsApp: {contact.whatsappDisplay || cleanWhatsappDigits}
                      </p>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-wider text-emerald-300 transition-transform group-hover:translate-x-1">
                    Chat →
                  </span>
                </a>
              ) : (
                <div className="flex items-center justify-between rounded-2xl border border-dashed border-emerald-500/35 bg-emerald-500/[0.05] p-5">
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-syne)] text-base font-bold text-white">
                        WhatsApp Contact (Placeholder)
                      </p>
                      <p className="mt-0.5 font-[family-name:var(--font-jetbrains-mono)] text-[11px] text-zinc-400">
                        {contact.whatsappDisplayPlaceholder}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Both Instagram Accounts Clearly Distinguished */}
              <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                <a
                  href={contact.primaryInstagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3.5 rounded-2xl border border-white/10 bg-[#111116] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a853]/50"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4a853]/30 bg-[#d4a853]/10 text-[#f2cf84] transition group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                      <InstagramIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-[#d4a853]">
                        {contact.primaryInstagram.role}
                      </p>
                      <p className="text-sm font-bold text-white group-hover:text-[#f2cf84]">
                        {contact.primaryInstagram.handle}
                      </p>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-wider text-zinc-500 transition group-hover:text-[#f2cf84]">
                    Follow →
                  </span>
                </a>

                <a
                  href={contact.secondaryInstagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3.5 rounded-2xl border border-white/10 bg-[#111116] p-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a853]/50"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] text-zinc-300 transition group-hover:bg-[#d4a853] group-hover:text-[#060608]">
                      <InstagramIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="font-[family-name:var(--font-jetbrains-mono)] text-[10px] uppercase tracking-[0.12em] text-zinc-400">
                        {contact.secondaryInstagram.role}
                      </p>
                      <p className="text-sm font-bold text-white group-hover:text-[#f2cf84]">
                        {contact.secondaryInstagram.handle}
                      </p>
                    </div>
                  </div>
                  <span className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] uppercase tracking-wider text-zinc-500 transition group-hover:text-[#f2cf84]">
                    Edits →
                  </span>
                </a>
              </div>
            </div>
          </RevealOnScroll>

          {/* Right Project Enquiry Form */}
          <RevealOnScroll delayMs={120} className="lg:col-span-7">
            <form
              onSubmit={handleFormSubmit}
              className="rounded-2xl border border-white/15 bg-[#111116] p-6 sm:p-9"
            >
              <div className="border-b border-white/10 pb-5">
                <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.18em] text-[#f2cf84]">
                  PROJECT ENQUIRY FORM
                </p>
                <h3 className="mt-2 font-[family-name:var(--font-syne)] text-2xl font-bold text-white">
                  Tell Me About Your Video Project
                </h3>
              </div>

              <div className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Client Name *
                    </label>
                    <input
                      id="client-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Your name or brand"
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#08080c] px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4a853] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Email Address *
                    </label>
                    <input
                      id="client-email"
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#08080c] px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4a853] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="project-type"
                      className="block font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Project Type
                    </label>
                    <select
                      id="project-type"
                      value={selectedService}
                      onChange={(e) => onSelectService(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#08080c] px-4 py-3.5 text-sm text-white focus:border-[#d4a853] focus:outline-none"
                    >
                      <optgroup label="Packages & Pricing">
                        {pricingData.map((p) => (
                          <option key={p.id} value={`${p.title} (${p.price})`}>
                            {p.title} — {p.price}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Portfolio Categories">
                        {projectCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </optgroup>
                      <option value="Custom Project Quote (Custom)">
                        Custom Project Quote
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="budget-range"
                      className="block font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300"
                    >
                      Budget Range
                    </label>
                    <select
                      id="budget-range"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-[#08080c] px-4 py-3.5 text-sm text-white focus:border-[#d4a853] focus:outline-none"
                    >
                      {contact.budgetRanges.map((range) => (
                        <option key={range} value={range}>
                          {range}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="project-description"
                    className="block font-[family-name:var(--font-jetbrains-mono)] text-xs uppercase tracking-[0.14em] text-zinc-300"
                  >
                    Project Description *
                  </label>
                  <textarea
                    id="project-description"
                    rows={4}
                    required
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Share your video idea, raw footage format, expected duration, reference links, and target timeline..."
                    className="mt-2 w-full resize-none rounded-xl border border-white/15 bg-[#08080c] px-4 py-3.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#d4a853] focus:outline-none"
                  />
                </div>

                {submitState === "sent" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3.5 text-sm text-emerald-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitMessage}</span>
                  </div>
                )}

                {submitState === "error" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 text-sm text-amber-200">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{submitMessage}</span>
                  </div>
                )}

                {/* Honest submission actions */}
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {hasEndpoint ? (
                    <button
                      type="submit"
                      disabled={submitState === "submitting"}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d4a853] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#060608] transition hover:bg-[#f2cf84] disabled:opacity-60"
                    >
                      <Send className="h-4 w-4" />
                      {submitState === "submitting"
                        ? "Sending Enquiry..."
                        : "Send Project Enquiry"}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#d4a853] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#060608] transition hover:bg-[#f2cf84]"
                    >
                      <Mail className="h-4 w-4" />
                      Send via Email App
                    </button>
                  )}

                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-emerald-300 transition hover:bg-emerald-500 hover:text-[#060608]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send on WhatsApp
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-200 transition hover:border-[#d4a853] hover:text-white"
                  >
                    {copiedBrief ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-400" />
                        Brief Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        Copy Brief
                      </>
                    )}
                  </button>
                </div>

                {!hasEndpoint && (
                  <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] leading-relaxed text-zinc-500">
                    Clicking &ldquo;Send via Email App&rdquo; prepares your structured brief for{" "}
                    <span className="text-zinc-300">{contact.email}</span>, or use{" "}
                    <span className="text-emerald-300">Send on WhatsApp</span> for instant messaging.
                  </p>
                )}
              </div>
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
