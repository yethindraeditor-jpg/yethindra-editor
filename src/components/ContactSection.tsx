"use client";

import { useRef, useState, type FormEvent } from "react";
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
  projectCategories,
  servicesData as defaultServicesData,
  siteConfig as defaultSiteConfig,
  type ServiceItem,
  type SiteConfig,
} from "@/data/portfolio";
import { RevealOnScroll } from "./RevealOnScroll";

interface ContactSectionProps {
  config?: SiteConfig;
  services?: ServiceItem[];
  selectedService: string;
  onSelectService: (service: string) => void;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function ContactSection({
  config,
  services,
  selectedService,
  onSelectService,
}: ContactSectionProps) {
  const siteConfig = config ?? defaultSiteConfig;
  const servicesData = services ?? defaultServicesData;
  const { contact, brandName, ownerName } = siteConfig;

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState(contact.budgetRanges[1]);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [submitState, setSubmitState] = useState<
    "idle" | "sent" | "error"
  >("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [preparedWhatsappUrl, setPreparedWhatsappUrl] = useState("");

  const cleanWhatsappDigits = contact.whatsappNumber.replace(/\D/g, "");
  const hasRealWhatsapp =
    !contact.isWhatsappPlaceholder && cleanWhatsappDigits.length >= 8;

  const buildWhatsappInquiryText = () => {
    return [
      `New Project Inquiry`,
      ``,
      `Client Name: ${clientName.trim()}`,
      `Email: ${clientEmail.trim()}`,
      `Project Details: ${projectDescription.trim()}`,
    ].join("\n");
  };

  const buildBriefText = () => {
    return [
      `New Project Inquiry`,
      ``,
      `Client Name: ${clientName.trim() || "Not provided"}`,
      `Email: ${clientEmail.trim() || "Not provided"}`,
      `Project Type: ${selectedService}`,
      `Budget Range: ${budgetRange}`,
      `Project Details: ${projectDescription.trim() || "Not provided"}`,
    ].join("\n");
  };

  const mailtoUrl = `mailto:${contact.email}?subject=${encodeURIComponent(
    `Project Enquiry (${selectedService}) — ${clientName.trim() || brandName}`
  )}&body=${encodeURIComponent(buildBriefText())}`;

  const whatsappDirectUrl =
    contact.whatsappUrl || `https://wa.me/${cleanWhatsappDigits}`;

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

  const validateFields = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = clientName.trim();
    const trimmedEmail = clientEmail.trim();
    const trimmedMessage = projectDescription.trim();

    if (!trimmedName) {
      errors.name = "Client Name is required.";
    }

    if (!trimmedEmail) {
      errors.email = "Email Address is required.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address (e.g. name@domain.com).";
    }

    if (!trimmedMessage) {
      errors.message = "Project Details / Message is required.";
    }

    return errors;
  };

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitMessage("");

    const errors = validateFields();
    setFieldErrors(errors);

    if (errors.name || errors.email || errors.message) {
      setSubmitState("error");
      setSubmitMessage(
        "Please fill in all required fields with a valid email address before submitting."
      );
      if (errors.name) {
        nameInputRef.current?.focus();
      } else if (errors.email) {
        emailInputRef.current?.focus();
      } else if (errors.message) {
        messageInputRef.current?.focus();
      }
      return;
    }

    const targetUrl = `${whatsappDirectUrl}?text=${encodeURIComponent(
      buildWhatsappInquiryText()
    )}`;
    setPreparedWhatsappUrl(targetUrl);
    setSubmitState("sent");
    setSubmitMessage(
      "WhatsApp opened with your pre-filled project inquiry. Please review the message and press Send in WhatsApp."
    );
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/[0.08] bg-[#121216] py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Direct Channels */}
          <div className="lg:col-span-5">
            <RevealOnScroll>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#477BFF]">
                <span className="h-px w-6 bg-[#477BFF]" />
                {contact.eyebrow}
              </span>
              <h2 className="mt-4 font-[family-name:var(--font-space-grotesk)] text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {contact.headline}
              </h2>
            </RevealOnScroll>
            <RevealOnScroll delayMs={90}>
              <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
                {contact.subtitle}
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={140}>
              {/* Brand & Owner Card */}
              <div className="mt-8 rounded-xl border border-white/10 bg-[#080808] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#477BFF]">
                  {brandName}
                </p>
                <p className="mt-1 font-[family-name:var(--font-space-grotesk)] text-lg font-bold text-white">
                  {ownerName}
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA]">
                  {siteConfig.profession} • {siteConfig.location}
                </p>
              </div>

              <div className="mt-4 space-y-4">
                {/* Email Card */}
                <div className="rounded-xl border border-white/10 bg-[#080808] p-5 transition-colors duration-200 hover:border-[#477BFF]/50">
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-4"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#121216] text-[#477BFF]">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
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
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#477BFF]/45 bg-[#477BFF]/12 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-[#477BFF]"
                    >
                      <Mail className="h-3 w-3" />
                      Send Email
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#121216] px-3.5 py-1.5 text-[11px] font-medium text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#477BFF]" />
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

                {/* WhatsApp Direct Card */}
                {hasRealWhatsapp ? (
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-[#477BFF]/40 bg-[#080808] p-5 transition-all duration-300 hover:border-[#477BFF] hover:bg-[#477BFF]/10"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#477BFF] text-white transition group-hover:bg-[#5A89FF]">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                          Chat on WhatsApp
                        </p>
                        <p className="text-xs font-medium text-[#A1A1AA]">
                          WhatsApp: {contact.whatsappDisplay || cleanWhatsappDigits}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#477BFF] transition-transform group-hover:translate-x-1">
                      Chat →
                    </span>
                  </a>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-white/20 bg-[#080808] p-5">
                    <div className="flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#121216] text-[#A1A1AA]">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-space-grotesk)] text-base font-bold text-white">
                          WhatsApp Contact
                        </p>
                        <p className="mt-0.5 text-xs text-[#A1A1AA]">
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
                    className="group flex items-center justify-between gap-3.5 rounded-xl border border-white/10 bg-[#080808] p-4 transition-colors duration-200 hover:border-[#477BFF]/55"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#121216] text-[#477BFF] transition group-hover:bg-[#477BFF] group-hover:text-white">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#477BFF]">
                          {contact.primaryInstagram.role}
                        </p>
                        <p className="text-sm font-bold text-white">
                          {contact.primaryInstagram.handle}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA] transition group-hover:text-[#477BFF]">
                      Follow →
                    </span>
                  </a>

                  <a
                    href={contact.secondaryInstagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3.5 rounded-xl border border-white/10 bg-[#080808] p-4 transition-colors duration-200 hover:border-[#477BFF]/55"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#121216] text-[#C5C7CE] transition group-hover:bg-[#477BFF] group-hover:text-white">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                          {contact.secondaryInstagram.role}
                        </p>
                        <p className="text-sm font-bold text-white">
                          {contact.secondaryInstagram.handle}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA] transition group-hover:text-[#477BFF]">
                      Edits →
                    </span>
                  </a>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right Project Enquiry Form */}
          <RevealOnScroll delayMs={120} className="lg:col-span-7">
            <form
              noValidate
              onSubmit={handleFormSubmit}
              className="rounded-xl border border-white/12 bg-[#080808] p-6 sm:p-9"
            >
              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#477BFF]">
                    PROJECT ENQUIRY FORM
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-space-grotesk)] text-2xl font-bold text-white">
                    Tell Me About Your Video Project
                  </h3>
                </div>
                <p className="text-[11px] font-medium text-[#A1A1AA]">
                  <span className="text-[#477BFF]">*</span> Required fields
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                    >
                      Client Name <span className="text-[#477BFF]">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id="client-name"
                      name="clientName"
                      type="text"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={
                        fieldErrors.name ? "client-name-error" : undefined
                      }
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            name: undefined,
                          }));
                        }
                      }}
                      placeholder="Your name or brand"
                      className={`mt-2 w-full rounded-lg border bg-[#121216] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.name
                          ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                          : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p
                        id="client-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-rose-400"
                      >
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                    >
                      Email Address <span className="text-[#477BFF]">*</span>
                    </label>
                    <input
                      ref={emailInputRef}
                      id="client-email"
                      name="clientEmail"
                      type="email"
                      required
                      aria-required="true"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? "client-email-error" : undefined
                      }
                      value={clientEmail}
                      onChange={(e) => {
                        setClientEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({
                            ...prev,
                            email: undefined,
                          }));
                        }
                      }}
                      placeholder="you@example.com"
                      className={`mt-2 w-full rounded-lg border bg-[#121216] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.email
                          ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                          : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="client-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-rose-400"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="project-type"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                    >
                      Project Type
                    </label>
                    <select
                      id="project-type"
                      name="projectType"
                      value={selectedService}
                      onChange={(e) => onSelectService(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#121216] px-4 py-3.5 text-sm text-white transition-all duration-200 focus:border-[#477BFF] focus:outline-none focus:ring-1 focus:ring-[#477BFF]/40"
                    >
                      <optgroup label="Services">
                        {servicesData.map((service) => (
                          <option key={service.id} value={service.title}>
                            {service.title}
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
                      <option value="Custom Project Quote">
                        Custom Project Quote
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="budget-range"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                    >
                      Budget Range
                    </label>
                    <select
                      id="budget-range"
                      name="budgetRange"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#121216] px-4 py-3.5 text-sm text-white transition-all duration-200 focus:border-[#477BFF] focus:outline-none focus:ring-1 focus:ring-[#477BFF]/40"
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
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE]"
                  >
                    Project Details / Message{" "}
                    <span className="text-[#477BFF]">*</span>
                  </label>
                  <textarea
                    ref={messageInputRef}
                    id="project-description"
                    name="projectDescription"
                    rows={4}
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message
                        ? "project-description-error"
                        : undefined
                    }
                    value={projectDescription}
                    onChange={(e) => {
                      setProjectDescription(e.target.value);
                      if (fieldErrors.message) {
                        setFieldErrors((prev) => ({
                          ...prev,
                          message: undefined,
                        }));
                      }
                    }}
                    placeholder="Share your video idea, raw footage format, expected duration, reference links, and target timeline..."
                    className={`mt-2 w-full resize-none rounded-lg border bg-[#121216] px-4 py-3.5 text-sm text-white placeholder:text-[#A1A1AA]/60 transition-all duration-200 focus:outline-none focus:ring-1 ${
                      fieldErrors.message
                        ? "border-rose-500/75 focus:border-rose-400 focus:ring-rose-500/35"
                        : "border-white/15 focus:border-[#477BFF] focus:ring-[#477BFF]/40"
                    }`}
                  />
                  {fieldErrors.message && (
                    <p
                      id="project-description-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-400"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {submitState === "sent" && (
                  <div
                    role="status"
                    className="space-y-3 rounded-lg border border-[#477BFF]/50 bg-[#477BFF]/12 p-4 text-sm text-white"
                  >
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#477BFF]" />
                      <span>{submitMessage}</span>
                    </div>
                    {preparedWhatsappUrl && (
                      <div className="pl-6">
                        <a
                          href={preparedWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#477BFF] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-[#5A89FF]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Open WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {submitState === "error" && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-rose-500/45 bg-[#121216] p-4 text-sm text-[#C5C7CE]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    <span>{submitMessage}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#477BFF] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:bg-[#5A89FF]"
                  >
                    <Send className="h-4 w-4" />
                    Send Message
                  </button>

                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#121216] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
                  >
                    <Mail className="h-4 w-4 text-[#477BFF]" />
                    Email App
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#121216] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5C7CE] transition hover:border-[#477BFF] hover:text-white"
                  >
                    {copiedBrief ? (
                      <>
                        <Check className="h-4 w-4 text-[#477BFF]" />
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

                <p className="text-xs leading-relaxed text-[#A1A1AA]">
                  Clicking &ldquo;Send Message&rdquo; opens WhatsApp (+91{" "}
                  {contact.whatsappDisplay}) with your details pre-filled so you
                  can review and send directly.
                </p>
              </div>
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
