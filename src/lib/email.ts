import nodemailer from "nodemailer";
import { Resend } from "resend";
import type { DemoRequestInput } from "@/lib/validation";
import { demoIndustries, siteConfig } from "@/lib/site-config";

/**
 * Outcome of one email send. Sending never throws: the Resend SDK resolves
 * with `{ data, error }` for provider rejections (bad sender, unverified
 * domain, rate limit, ...) and can still reject on network failures, so both
 * are folded into this result for the caller to act on explicitly.
 */
export type EmailResult =
  | { ok: true; id: string | null }
  | {
      ok: false;
      reason: "not_configured" | "provider_error" | "exception";
      detail: string;
    };

/**
 * Two delivery options, chosen by which settings exist:
 * - Gmail SMTP: GMAIL_APP_PASSWORD (a Google app password for strawapp.ai@gmail.com).
 *   Messages are sent as that Gmail account itself, authenticated by Google.
 * - Resend: RESEND_API_KEY plus RESEND_FROM_EMAIL, a sender verified with Resend
 *   (never the Gmail address). Used when no Gmail password is set.
 */
type EmailConfig =
  | { kind: "gmail"; user: string; appPassword: string; from: string; salesInbox: string }
  | { kind: "resend"; apiKey: string; from: string; salesInbox: string };

function readConfig(): EmailConfig | null {
  const salesInbox = process.env.SALES_INBOX_EMAIL?.trim() || siteConfig.email;

  // App passwords are shown with spaces ("abcd efgh ..."); they are not part of the secret.
  const appPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (appPassword) {
    const user = process.env.GMAIL_USER?.trim() || siteConfig.email;
    return {
      kind: "gmail",
      user,
      appPassword,
      from: `Straw <${user}>`,
      salesInbox,
    };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  if (!apiKey || !from) return null;
  return { kind: "resend", apiKey, from, salesInbox };
}

/** True when either Gmail or Resend delivery is fully configured. */
export function isEmailDeliveryConfigured(): boolean {
  return readConfig() !== null;
}

function industryLabel(slug: string) {
  return demoIndustries.find((industry) => industry.value === slug)?.label ?? slug;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Header values must stay on one line. */
function singleLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}

type Message = {
  to: string;
  replyTo: string;
  subject: string;
  html: string;
  text: string;
};

async function deliver(config: EmailConfig, message: Message): Promise<EmailResult> {
  try {
    if (config.kind === "gmail") {
      const transport = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: { user: config.user, pass: config.appPassword },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      });
      const info = await transport.sendMail({ from: config.from, ...message });
      // Success means the server accepted the recipient. A rejected recipient
      // does not throw, so check for it explicitly.
      if (!info.accepted?.length || info.rejected?.length) {
        return {
          ok: false,
          reason: "provider_error",
          detail: `Gmail did not accept the message: ${info.response ?? "no response"}`,
        };
      }
      return { ok: true, id: info.messageId ?? null };
    }

    const resend = new Resend(config.apiKey);
    const { data, error } = await resend.emails.send({
      from: config.from,
      ...message,
    });
    if (error) {
      return {
        ok: false,
        reason: "provider_error",
        detail: `${error.name}: ${error.message}`,
      };
    }
    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    return {
      ok: false,
      reason: "exception",
      detail: error instanceof Error ? error.message : String(error),
    };
  }
}

const NOT_CONFIGURED: EmailResult = {
  ok: false,
  reason: "not_configured",
  detail: "Set GMAIL_APP_PASSWORD, or RESEND_API_KEY with RESEND_FROM_EMAIL.",
};

export async function sendDemoRequestNotification(
  data: DemoRequestInput,
): Promise<EmailResult> {
  const config = readConfig();
  if (!config) return NOT_CONFIGURED;

  const rows: [string, string][] = [
    ["Name", data.name],
    ["Email", data.email],
    ["Organization", data.company],
    ["Organization type", industryLabel(data.industry)],
  ];
  if (data.hourlyEmployees) rows.push(["Team size", data.hourlyEmployees]);
  if (data.currentTools) rows.push(["Current tools", data.currentTools]);
  if (data.workflowExample) rows.push(["Workflow to help with", data.workflowExample]);

  const rowsHtml = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px;color:#666;font-size:13px;vertical-align:top;">${escapeHtml(
          label,
        )}</td><td style="padding:6px 12px;font-size:14px;">${escapeHtml(value).replace(
          /\n/g,
          "<br />",
        )}</td></tr>`,
    )
    .join("");

  return deliver(config, {
    to: config.salesInbox,
    replyTo: data.email,
    subject: `New demo request: ${singleLine(data.company)}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;">
        <h2 style="margin-bottom:4px;">New demo request</h2>
        <p style="color:#666;margin-top:0;">Submitted via the Straw website. Reply to this email to reach the requester.</p>
        <table style="border-collapse:collapse;width:100%;">${rowsHtml}</table>
      </div>
    `,
    text: [
      "New demo request (Straw website). Reply to reach the requester.",
      "",
      ...rows.map(([label, value]) => `${label}: ${value}`),
    ].join("\n"),
  });
}

export async function sendDemoRequestConfirmation(
  data: DemoRequestInput,
): Promise<EmailResult> {
  const config = readConfig();
  if (!config) return NOT_CONFIGURED;

  const firstName = data.name.trim().split(/\s+/)[0] ?? data.name;

  return deliver(config, {
    to: data.email,
    replyTo: siteConfig.email,
    subject: "We received your Straw demo request",
    html: `
      <div style="font-family:sans-serif;max-width:560px;">
        <h2>Thanks, ${escapeHtml(firstName)}.</h2>
        <p>
          We received your request for a Straw demo for ${escapeHtml(data.company)}.
          We&rsquo;ll email you at ${escapeHtml(data.email)} to arrange a walkthrough.
          This is a confirmation that your request arrived, not a scheduled meeting.
        </p>
        <p>
          Questions in the meantime? Reply to this email or write to
          <a href="mailto:${siteConfig.email}">${siteConfig.email}</a>.
        </p>
        <p style="color:#666;font-size:12px;margin-top:32px;">
          Straw &middot; You received this because you requested a demo on our website.
        </p>
      </div>
    `,
    text: [
      `Thanks, ${firstName}.`,
      "",
      `We received your request for a Straw demo for ${data.company}. We'll email you at ${data.email} to arrange a walkthrough. This confirms your request arrived; it is not a scheduled meeting.`,
      "",
      `Questions in the meantime? Reply to this email or write to ${siteConfig.email}.`,
    ].join("\n"),
  });
}
