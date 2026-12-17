"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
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
import { useStudioAudio } from "./AudioSystem";
import { BlurRevealText } from "./BlurRevealText";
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
  const { playSfx } = useStudioAudio();

  const nameInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);

  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [budgetRange, setBudgetRange] = useState(contact.budgetRanges[1]);
  const [honeypot, setHoneypot] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const [submitting, setSubmitting] = useState(false);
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
      `Project Type: ${selectedService}`,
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
      errors.message = "Project Details are required.";
    }

    return errors;
  };

  const focusFirstError = (errors: FieldErrors) => {
    if (errors.name) nameInputRef.current?.focus();
    else if (errors.email) emailInputRef.current?.focus();
    else if (errors.message) messageInputRef.current?.focus();
  };

  const handleWhatsappSubmit = () => {
    playSfx("click");
    setSubmitMessage("");
    const errors = validateFields();
    setFieldErrors(errors);

    if (errors.name || errors.email || errors.message) {
      setSubmitState("error");
      setSubmitMessage(
        "Please complete Client Name, valid Email Address, and Project Details before opening WhatsApp."
      );
      focusFirstError(errors);
      return;
    }

    const targetUrl = `${whatsappDirectUrl}?text=${encodeURIComponent(
      buildWhatsappInquiryText()
    )}`;
    setPreparedWhatsappUrl(targetUrl);
    setSubmitState("sent");
    setSubmitMessage(
      "WhatsApp opened with your pre-filled project inquiry. Please review and send directly."
    );
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    playSfx("click");
    setSubmitMessage("");
    setPreparedWhatsappUrl("");

    const errors = validateFields();
    setFieldErrors(errors);

    if (errors.name || errors.email || errors.message) {
      setSubmitState("error");
      setSubmitMessage(
        "Please fill in all required fields with a valid email address before submitting."
      );
      focusFirstError(errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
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
          message: projectDescription.trim(),
          website: honeypot,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        configured?: boolean;
      } | null;

      if (!res.ok || !data?.ok) {
        const targetUrl = `${whatsappDirectUrl}?text=${encodeURIComponent(
          buildWhatsappInquiryText()
        )}`;
        setPreparedWhatsappUrl(targetUrl);
        setSubmitState("error");
        setSubmitMessage(
          data?.error ||
            "Direct server email delivery is unavailable right now. Please send via WhatsApp or Email App below."
        );
        return;
      }

      setSubmitState("sent");
      setSubmitMessage(
        `Thank you, ${clientName.trim()}. Your project enquiry has been sent to ${contact.email}.`
      );
      setClientName("");
      setClientEmail("");
      setProjectDescription("");
    } catch {
      setSubmitState("error");
      setSubmitMessage(
        "Network error while sending your enquiry. Please use WhatsApp or Email App below."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/15 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Reference Slide 9 Monumental Centered Contact Statement */}
        <div className="mb-14 border-b-2 border-white/20 pb-14 text-center">
          <BlurRevealText
            as="h2"
            text="CONTACT"
            wordStaggerMs={70}
            className="font-[family-name:var(--font-editorial)] text-5xl uppercase tracking-[0.06em] text-[#EEEEE6] sm:text-7xl"
          />

          <div className="mt-10 grid gap-8 sm:grid-cols-2">
            {hasRealWhatsapp && (
              <div>
                <BlurRevealText
                  as="p"
                  text="PHONE"
                  baseDelayMs={80}
                  className="font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.14em] text-[#EEEEE6] sm:text-2xl"
                />
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block font-[family-name:var(--font-editorial)] text-2xl tracking-[0.08em] text-[#D4D2CE] transition hover:text-[#FFFFFF] sm:text-3xl"
                >
                  +91 {contact.whatsappDisplay || cleanWhatsappDigits}
                </a>
              </div>
            )}

            <div>
              <BlurRevealText
                as="p"
                text="EMAIL"
                baseDelayMs={140}
                className="font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.14em] text-[#EEEEE6] sm:text-2xl"
              />
              <a
                href={`mailto:${contact.email}`}
                className="mt-2 inline-block break-all font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.06em] text-[#D4D2CE] transition hover:text-[#FFFFFF] sm:text-2xl"
              >
                {contact.email}
              </a>
            </div>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Direct Channels */}
          <div className="lg:col-span-5">
            <RevealOnScroll variant="blur">
              <span className="inline-flex items-center gap-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.2em] text-[#C7C5C2]">
                <span className="h-[2px] w-6 bg-[#FFFFFF]/70" />
                {contact.eyebrow}
              </span>
              <BlurRevealText
                as="h3"
                text={contact.headline}
                className="mt-3 font-[family-name:var(--font-editorial)] text-3xl uppercase tracking-[0.04em] text-[#EEEEE6] sm:text-4xl"
              />
            </RevealOnScroll>
            <RevealOnScroll delayMs={90} variant="blur">
              <p className="mt-4 text-base leading-relaxed text-[#D4D2CE]">
                {contact.subtitle}
              </p>
            </RevealOnScroll>

            <RevealOnScroll delayMs={140} variant="blur">
              {/* Brand & Owner Card */}
              <div className="mt-8 border border-white/18 bg-[#09090B]/80 p-5 backdrop-blur-md">
                <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.16em] text-[#C7C5C2]">
                  {brandName}
                </p>
                <p className="mt-1 font-[family-name:var(--font-editorial)] text-xl uppercase tracking-[0.04em] text-[#EEEEE6]">
                  {ownerName}
                </p>
                <p className="mt-1 text-xs text-[#C7C5C2]">
                  {siteConfig.profession} • {siteConfig.location}
                </p>
              </div>

              <div className="mt-4 space-y-4">
                {/* Email Card */}
                <div className="border border-white/18 bg-[#09090B]/80 p-5 backdrop-blur-md transition-colors duration-200 hover:border-[#EEEEE6]/60">
                  <a
                    href={`mailto:${contact.email}`}
                    className="flex items-center gap-4"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#101114] text-[#FFFFFF]">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.14em] text-[#A1A1AA]">
                        Email Contact
                      </p>
                      <p className="break-all text-sm font-semibold text-[#FFFFFF] sm:text-base">
                        {contact.email}
                      </p>
                    </div>
                  </a>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
                    <a
                      href={`mailto:${contact.email}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#FFFFFF]/50 bg-white/10 px-4 py-1.5 font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-[0.1em] text-[#FFFFFF] transition hover:bg-[#FFFFFF] hover:text-[#101114]"
                    >
                      <Mail className="h-3 w-3" />
                      Send Email
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#101114] px-3.5 py-1.5 text-[11px] font-medium text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FFFFFF]" />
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
                {hasRealWhatsapp && (
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-[#FFFFFF]/50 bg-[#181A20] p-5 transition-all duration-300 hover:border-[#FFFFFF] hover:bg-[#20232B]"
                  >
                    <div className="flex items-center gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FFFFFF] text-[#101114] transition group-hover:bg-[#FFFFFF]">
                        <MessageCircle className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-montserrat)] text-base font-bold text-[#FFFFFF]">
                          Chat on WhatsApp
                        </p>
                        <p className="text-xs font-medium text-[#A1A1AA]">
                          WhatsApp: +91 {contact.whatsappDisplay || cleanWhatsappDigits}
                        </p>
                      </div>
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-wider text-[#FFFFFF] transition-transform group-hover:translate-x-1">
                      Chat →
                    </span>
                  </a>
                )}

                {/* Both Instagram Accounts Kept Strictly Separate */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
                  <a
                    href={contact.primaryInstagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3.5 rounded-xl border border-white/12 bg-[#181A20] p-4 transition-colors duration-200 hover:border-[#FFFFFF]/65"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#101114] text-[#FFFFFF] transition group-hover:bg-[#FFFFFF] group-hover:text-[#101114]">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#FFFFFF]">
                          {contact.primaryInstagram.role}
                        </p>
                        <p className="text-sm font-bold text-[#FFFFFF]">
                          {contact.primaryInstagram.handle}
                        </p>
                      </div>
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA] transition group-hover:text-[#FFFFFF]">
                      Follow →
                    </span>
                  </a>

                  <a
                    href={contact.secondaryInstagram.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3.5 rounded-xl border border-white/12 bg-[#181A20] p-4 transition-colors duration-200 hover:border-[#FFFFFF]/65"
                  >
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#101114] text-[#A1A1AA] transition group-hover:bg-[#FFFFFF] group-hover:text-[#101114]">
                        <InstagramIcon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-[family-name:var(--font-space-grotesk)] text-[10px] font-medium uppercase tracking-[0.12em] text-[#A1A1AA]">
                          {contact.secondaryInstagram.role}
                        </p>
                        <p className="text-sm font-bold text-[#FFFFFF]">
                          {contact.secondaryInstagram.handle}
                        </p>
                      </div>
                    </div>
                    <span className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium uppercase tracking-wider text-[#A1A1AA] transition group-hover:text-[#FFFFFF]">
                      Edits →
                    </span>
                  </a>
                </div>
              </div>
            </RevealOnScroll>
          </div>

          {/* Right Project Enquiry Form */}
          <RevealOnScroll delayMs={120} variant="blur" className="lg:col-span-7">
            <form
              noValidate
              onSubmit={handleFormSubmit}
              className="border border-white/20 bg-[#09090B]/85 p-6 backdrop-blur-md sm:p-9"
            >
              {/* Hidden spam trap field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website-field">Website</label>
                <input
                  id="website-field"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-5">
                <div>
                  <p className="font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.18em] text-[#FFFFFF]">
                    PROJECT ENQUIRY FORM
                  </p>
                  <h3 className="mt-2 font-[family-name:var(--font-montserrat)] text-xl font-bold text-[#FFFFFF] sm:text-2xl">
                    Tell Me About Your Video Project
                  </h3>
                </div>
                <p className="font-[family-name:var(--font-space-grotesk)] text-[11px] font-medium text-[#A1A1AA]">
                  <span className="text-[#FFFFFF]">*</span> Required fields
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="client-name"
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF]"
                    >
                      Client Name <span className="text-[#FFFFFF]">*</span>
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
                      className={`mt-2 w-full rounded-lg border bg-[#101114] px-4 py-3.5 text-sm text-[#FFFFFF] placeholder:text-[#A1A1AA]/55 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.name
                          ? "border-rose-400/80 focus:border-rose-300 focus:ring-rose-400/35"
                          : "border-white/15 focus:border-[#FFFFFF] focus:ring-[#FFFFFF]/45"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p
                        id="client-name-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FFFFFF]"
                      >
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-email"
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF]"
                    >
                      Email Address <span className="text-[#FFFFFF]">*</span>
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
                      className={`mt-2 w-full rounded-lg border bg-[#101114] px-4 py-3.5 text-sm text-[#FFFFFF] placeholder:text-[#A1A1AA]/55 transition-all duration-200 focus:outline-none focus:ring-1 ${
                        fieldErrors.email
                          ? "border-rose-400/80 focus:border-rose-300 focus:ring-rose-400/35"
                          : "border-white/15 focus:border-[#FFFFFF] focus:ring-[#FFFFFF]/45"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="client-email-error"
                        role="alert"
                        className="mt-1.5 text-xs font-medium text-[#FFFFFF]"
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
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF]"
                    >
                      Project Type
                    </label>
                    <select
                      id="project-type"
                      name="projectType"
                      value={selectedService}
                      onChange={(e) => onSelectService(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#101114] px-4 py-3.5 text-sm text-[#FFFFFF] transition-all duration-200 focus:border-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#FFFFFF]/45"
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
                      className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF]"
                    >
                      Budget Range
                    </label>
                    <select
                      id="budget-range"
                      name="budgetRange"
                      value={budgetRange}
                      onChange={(e) => setBudgetRange(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#101114] px-4 py-3.5 text-sm text-[#FFFFFF] transition-all duration-200 focus:border-[#FFFFFF] focus:outline-none focus:ring-1 focus:ring-[#FFFFFF]/45"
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
                    className="block font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF]"
                  >
                    Project Details <span className="text-[#FFFFFF]">*</span>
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
                    className={`mt-2 w-full resize-none rounded-lg border bg-[#101114] px-4 py-3.5 text-sm text-[#FFFFFF] placeholder:text-[#A1A1AA]/55 transition-all duration-200 focus:outline-none focus:ring-1 ${
                      fieldErrors.message
                        ? "border-rose-400/80 focus:border-rose-300 focus:ring-rose-400/35"
                        : "border-white/15 focus:border-[#FFFFFF] focus:ring-[#FFFFFF]/45"
                    }`}
                  />
                  {fieldErrors.message && (
                    <p
                      id="project-description-error"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#FFFFFF]"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {submitState === "sent" && (
                  <div
                    role="status"
                    className="space-y-3 rounded-lg border border-[#FFFFFF]/55 bg-[#101114] p-4 text-sm text-[#FFFFFF]"
                  >
                    <div className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FFFFFF]" />
                      <span>{submitMessage}</span>
                    </div>
                  </div>
                )}

                {submitState === "error" && (
                  <div
                    role="alert"
                    className="space-y-3 rounded-lg border border-[#FFFFFF]/50 bg-[#101114] p-4 text-sm text-[#FFFFFF]"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FFFFFF]" />
                      <span>{submitMessage}</span>
                    </div>
                    {preparedWhatsappUrl && (
                      <div className="flex flex-wrap gap-2 pl-6">
                        <a
                          href={preparedWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFFFFF] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.12em] text-[#101114] transition hover:bg-[#FFFFFF]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Open WhatsApp
                        </a>
                        <a
                          href={mailtoUrl}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#181A20] px-4 py-2 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF]"
                        >
                          <Mail className="h-3.5 w-3.5 text-[#FFFFFF]" />
                          Open Email App
                        </a>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    data-magnetic
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FFFFFF] px-7 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-semibold uppercase tracking-[0.14em] text-[#101114] transition-all duration-200 hover:bg-[#FFFFFF] disabled:opacity-65"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Project Enquiry
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsappSubmit}
                    data-magnetic
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FFFFFF]/50 bg-[#101114] px-5 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#FFFFFF] transition hover:border-[#FFFFFF] hover:bg-[#181A20]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#FFFFFF]" />
                    Send on WhatsApp
                  </button>

                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#101114] px-5 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                  >
                    <Mail className="h-4 w-4 text-[#FFFFFF]" />
                    Email App
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#101114] px-4 py-3.5 font-[family-name:var(--font-space-grotesk)] text-xs font-medium uppercase tracking-[0.12em] text-[#A1A1AA] transition hover:border-[#FFFFFF] hover:text-[#FFFFFF]"
                  >
                    {copiedBrief ? (
                      <>
                        <Check className="h-4 w-4 text-[#FFFFFF]" />
                        Copied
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
                  Send directly via the form, pre-fill WhatsApp (+91{" "}
                  {contact.whatsappDisplay}), or email{" "}
                  <a
                    href={`mailto:${contact.email}`}
                    className="text-[#FFFFFF] underline decoration-[#FFFFFF]/60 underline-offset-4 hover:text-[#FFFFFF]"
                  >
                    {contact.email}
                  </a>
                  .
                </p>
              </div>
            </form>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
