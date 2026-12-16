import { NextResponse } from "next/server";
import { siteConfig } from "@/data/portfolio";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  projectType?: unknown;
  budgetRange?: unknown;
  message?: unknown;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function POST(request: Request) {
  let body: ContactPayload;
  try {
    body = (await request.json()) as ContactPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 160);
  const projectType = sanitizeText(body.projectType, 120) || "General Enquiry";
  const budgetRange = sanitizeText(body.budgetRange, 100) || "Not specified";
  const message = sanitizeText(body.message, 5000);

  if (!name) {
    return NextResponse.json(
      { ok: false, error: "Client Name is required." },
      { status: 400 }
    );
  }

  if (!email || !EMAIL_REGEX.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid Email Address." },
      { status: 400 }
    );
  }

  if (!message) {
    return NextResponse.json(
      { ok: false, error: "Project Details / Message is required." },
      { status: 400 }
    );
  }

  const recipientEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.contact.email;

  const formattedBody = [
    `New Portfolio Enquiry — ${siteConfig.brandName}`,
    `----------------------------------------`,
    `Client Name: ${name}`,
    `Email Address: ${email}`,
    `Project Type: ${projectType}`,
    `Budget Range: ${budgetRange}`,
    ``,
    `Project Details / Message:`,
    message,
  ].join("\n");

  // 1. Resend (server-side API key only)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const fromAddress =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      `${siteConfig.brandName} <onboarding@resend.dev>`;

    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [recipientEmail],
          reply_to: email,
          subject: `New Project Enquiry (${projectType}) — ${name}`,
          text: formattedBody,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Unable to deliver your message through the email service right now. Please try again or use Email App / WhatsApp below.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Network error while contacting the email service. Please try again or use Email App / WhatsApp below.",
        },
        { status: 502 }
      );
    }
  }

  // 2. Web3Forms (server-side access key only)
  const web3FormsKey = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (web3FormsKey) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          name,
          email,
          subject: `New Project Enquiry (${projectType}) — ${name}`,
          message: formattedBody,
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { success?: boolean }
        | null;

      if (!res.ok || !data?.success) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Email delivery service returned an error. Please use Email App or WhatsApp below.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Network error while contacting the email service. Please use Email App or WhatsApp below.",
        },
        { status: 502 }
      );
    }
  }

  // 3. Formspree (server-side endpoint only)
  const formspreeEndpoint =
    process.env.FORMSPREE_ENDPOINT?.trim() ||
    siteConfig.contact.formEndpoint.trim();
  if (formspreeEndpoint) {
    try {
      const res = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          projectType,
          budgetRange,
          message,
          _replyto: email,
          _subject: `New Project Enquiry (${projectType}) — ${name}`,
        }),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Form submission endpoint returned an error. Please use Email App or WhatsApp below.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Network error while sending enquiry. Please use Email App or WhatsApp below.",
        },
        { status: 502 }
      );
    }
  }

  // No email service configured — refuse to fake success
  return NextResponse.json(
    {
      ok: false,
      configured: false,
      error: `Direct server email delivery is not configured yet. Add RESEND_API_KEY, WEB3FORMS_ACCESS_KEY, or FORMSPREE_ENDPOINT in .env.local to send directly to ${recipientEmail}, or use "Open in Email App" / "Send on WhatsApp" below.`,
    },
    { status: 503 }
  );
}
