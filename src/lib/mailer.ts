import { siteConfig } from "@/data/portfolio";

export interface RegistrationNotificationResult {
  sent: boolean;
  provider?: "resend" | "web3forms" | "formspree";
  reason?: string;
}

/**
 * Sends a registration notification to yethindra.editor@gmail.com.
 * Security: NEVER includes plain-text passwords or password hashes.
 */
export async function sendRegistrationNotification(input: {
  fullName: string;
  email: string;
  registeredAt: string;
}): Promise<RegistrationNotificationResult> {
  const recipientEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || siteConfig.contact.email;

  const subject = `New Portfolio Visitor Registered — ${input.fullName}`;
  const textBody = [
    `New Visitor Registration on ${siteConfig.brandName}`,
    `--------------------------------------------------`,
    `Full Name: ${input.fullName}`,
    `Email Address: ${input.email}`,
    `Registered At (UTC): ${input.registeredAt}`,
    ``,
    `Note: Password is stored securely using salted scrypt hashing and is never transmitted in notifications.`,
  ].join("\n");

  // 1. Resend (recommended)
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
          reply_to: input.email,
          subject,
          text: textBody,
        }),
      });

      if (!res.ok) {
        return {
          sent: false,
          provider: "resend",
          reason: `Resend returned status ${res.status}`,
        };
      }

      return { sent: true, provider: "resend" };
    } catch {
      return {
        sent: false,
        provider: "resend",
        reason: "Network error calling Resend API",
      };
    }
  }

  // 2. Web3Forms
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
          name: input.fullName,
          email: input.email,
          subject,
          message: textBody,
        }),
      });

      const data = (await res.json().catch(() => null)) as
        | { success?: boolean }
        | null;

      if (!res.ok || !data?.success) {
        return {
          sent: false,
          provider: "web3forms",
          reason: `Web3Forms returned status ${res.status}`,
        };
      }

      return { sent: true, provider: "web3forms" };
    } catch {
      return {
        sent: false,
        provider: "web3forms",
        reason: "Network error calling Web3Forms API",
      };
    }
  }

  // 3. Formspree
  const formspreeEndpoint = process.env.FORMSPREE_ENDPOINT?.trim();
  if (formspreeEndpoint) {
    try {
      const res = await fetch(formspreeEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: input.fullName,
          email: input.email,
          registeredAt: input.registeredAt,
          _replyto: input.email,
          _subject: subject,
          message: textBody,
        }),
      });

      if (!res.ok) {
        return {
          sent: false,
          provider: "formspree",
          reason: `Formspree returned status ${res.status}`,
        };
      }

      return { sent: true, provider: "formspree" };
    } catch {
      return {
        sent: false,
        provider: "formspree",
        reason: "Network error calling Formspree",
      };
    }
  }

  return {
    sent: false,
    reason:
      "Email notification provider not configured (set RESEND_API_KEY, WEB3FORMS_ACCESS_KEY, or FORMSPREE_ENDPOINT in .env.local).",
  };
}
