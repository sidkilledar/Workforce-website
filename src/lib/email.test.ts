import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.fn();
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

const sendMail = vi.fn();
const createTransport = vi.fn(() => ({ sendMail }));
vi.mock("nodemailer", () => ({ default: { createTransport: (...a: unknown[]) => createTransport(...(a as [])) } }));

import {
  isEmailDeliveryConfigured,
  sendDemoRequestConfirmation,
  sendDemoRequestNotification,
} from "@/lib/email";
import type { DemoRequestInput } from "@/lib/validation";

const request: DemoRequestInput = {
  name: "Jamie Rivera",
  email: "jamie@example.com",
  company: "Rivera <Catering>",
  industry: "catering",
  hourlyEmployees: "",
  currentTools: "",
  workflowExample: "",
  consent: true,
  company_website: "",
};

beforeEach(() => {
  send.mockReset();
  sendMail.mockReset();
  createTransport.mockClear();
  vi.stubEnv("GMAIL_APP_PASSWORD", "");
  vi.stubEnv("GMAIL_USER", "");
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("RESEND_FROM_EMAIL", "Straw <demo@verified.example>");
  vi.stubEnv("SALES_INBOX_EMAIL", "");
});

describe("email delivery", () => {
  it("reports configuration only when a key and verified sender exist", () => {
    expect(isEmailDeliveryConfigured()).toBe(true);
    vi.stubEnv("RESEND_FROM_EMAIL", "");
    expect(isEmailDeliveryConfigured()).toBe(false);
  });

  it("does not attempt to send when unconfigured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const result = await sendDemoRequestNotification(request);
    expect(result).toMatchObject({ ok: false, reason: "not_configured" });
    expect(send).not.toHaveBeenCalled();
  });

  it("sends the notification from the verified sender to the Gmail inbox", async () => {
    send.mockResolvedValue({ data: { id: "abc" }, error: null });
    const result = await sendDemoRequestNotification(request);
    expect(result).toEqual({ ok: true, id: "abc" });
    const payload = send.mock.calls[0][0];
    expect(payload.from).toBe("Straw <demo@verified.example>");
    expect(payload.to).toBe("strawapp.ai@gmail.com");
    expect(payload.replyTo).toBe("jamie@example.com");
    expect(payload.html).toContain("Rivera &lt;Catering&gt;");
    // Optional fields that were left blank are not listed.
    expect(payload.html).not.toContain("Workflow to help with");
    expect(payload.html).not.toContain("Team size");
  });

  it("includes the optional workflow description when provided", async () => {
    send.mockResolvedValue({ data: { id: "abc" }, error: null });
    await sendDemoRequestNotification({ ...request, workflowExample: "Call-out cover" });
    expect(send.mock.calls[0][0].html).toContain("Call-out cover");
  });

  it("treats a returned provider error as a failure, not a success", async () => {
    send.mockResolvedValue({
      data: null,
      error: { name: "validation_error", message: "Domain not verified", statusCode: 403 },
    });
    const result = await sendDemoRequestNotification(request);
    expect(result).toEqual({
      ok: false,
      reason: "provider_error",
      detail: "validation_error: Domain not verified",
    });
  });

  it("turns a thrown error into a failure result", async () => {
    send.mockRejectedValue(new Error("socket hang up"));
    const result = await sendDemoRequestNotification(request);
    expect(result).toEqual({ ok: false, reason: "exception", detail: "socket hang up" });
  });

  it("sends an accurate confirmation that replies to the Gmail inbox", async () => {
    send.mockResolvedValue({ data: { id: "c1" }, error: null });
    await sendDemoRequestConfirmation(request);
    const payload = send.mock.calls[0][0];
    expect(payload.to).toBe("jamie@example.com");
    expect(payload.replyTo).toBe("strawapp.ai@gmail.com");
    expect(payload.html).toContain("arrange a walkthrough");
    expect(payload.html).toContain("not a scheduled meeting");
    expect(payload.html).not.toMatch(/choose a time|book/i);
  });
});

describe("Gmail delivery", () => {
  beforeEach(() => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("RESEND_FROM_EMAIL", "");
    vi.stubEnv("GMAIL_APP_PASSWORD", "abcd efgh ijkl mnop");
  });

  it("counts as configured with only an app password", () => {
    expect(isEmailDeliveryConfigured()).toBe(true);
  });

  it("signs in to Gmail with the app password, spaces removed", async () => {
    sendMail.mockResolvedValue({ accepted: ["strawapp.ai@gmail.com"], rejected: [], messageId: "m1" });
    const result = await sendDemoRequestNotification(request);
    expect(result).toEqual({ ok: true, id: "m1" });
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        host: "smtp.gmail.com",
        secure: true,
        auth: { user: "strawapp.ai@gmail.com", pass: "abcdefghijklmnop" },
      }),
    );
    const mail = sendMail.mock.calls[0][0];
    expect(mail.from).toBe("Straw <strawapp.ai@gmail.com>");
    expect(mail.to).toBe("strawapp.ai@gmail.com");
    expect(mail.replyTo).toBe("jamie@example.com");
    expect(send).not.toHaveBeenCalled();
  });

  it("fails, not succeeds, when Gmail rejects the recipient", async () => {
    sendMail.mockResolvedValue({ accepted: [], rejected: ["jamie@example.com"], response: "550 no such user" });
    const result = await sendDemoRequestConfirmation(request);
    expect(result).toMatchObject({ ok: false, reason: "provider_error" });
  });

  it("turns a login or network error into a failure result", async () => {
    sendMail.mockRejectedValue(new Error("Invalid login: 535 Username and Password not accepted"));
    const result = await sendDemoRequestNotification(request);
    expect(result).toMatchObject({ ok: false, reason: "exception" });
  });
});
