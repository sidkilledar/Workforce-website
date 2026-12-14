import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const sendNotification = vi.fn();
const sendConfirmation = vi.fn();

vi.mock("@/lib/email", () => ({
  sendDemoRequestNotification: (...args: unknown[]) => sendNotification(...args),
  sendDemoRequestConfirmation: (...args: unknown[]) => sendConfirmation(...args),
}));

import { POST } from "@/app/api/demo/route";

function makeRequest(body: unknown, ip = `1.2.3.${Math.floor(Math.random() * 255)}`) {
  return new NextRequest("http://localhost/api/demo", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

const validPayload = {
  name: "Jamie Rivera",
  email: "jamie@example.com",
  company: "Rivera Restaurant Group",
  industry: "restaurant-groups",
  hourlyEmployees: "25–100",
  currentTools: "Scheduling software, POS, and team chat",
  workflowExample: "Shift swaps and handoffs across our cafés.",
  consent: true,
  company_website: "",
};

beforeEach(() => {
  sendNotification.mockReset().mockResolvedValue({ ok: true, id: "n1" });
  sendConfirmation.mockReset().mockResolvedValue({ ok: true, id: "c1" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/demo", () => {
  it("sends notification and confirmation emails for a valid request", async () => {
    const response = await POST(makeRequest(validPayload));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.status).toBe("success");
    expect(json.confirmationSent).toBe(true);
    expect(sendNotification).toHaveBeenCalledTimes(1);
    expect(sendConfirmation).toHaveBeenCalledTimes(1);
  });

  it("accepts a request with no workflow description, team size, or tools", async () => {
    const response = await POST(
      makeRequest({
        name: "Jamie Rivera",
        email: "jamie@example.com",
        company: "Rivera Restaurant Group",
        industry: "catering",
        consent: true,
      }),
    );
    expect(response.status).toBe(200);
    expect(sendNotification).toHaveBeenCalledTimes(1);
  });

  it("requires organization type and consent", async () => {
    const response = await POST(makeRequest({ ...validPayload, industry: "", consent: false }));
    const json = await response.json();
    expect(response.status).toBe(400);
    expect(json.fieldErrors.industry).toBeDefined();
    expect(json.fieldErrors.consent).toBeDefined();
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it("passes qualification context to the notification", async () => {
    await POST(makeRequest(validPayload));
    expect(sendNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        industry: "restaurant-groups",
        hourlyEmployees: "25–100",
        workflowExample: "Shift swaps and handoffs across our cafés.",
      }),
    );
  });

  it("returns validation errors for missing fields without sending email", async () => {
    const response = await POST(makeRequest({ ...validPayload, email: "not-an-email" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.fieldErrors.email).toBeDefined();
    expect(sendNotification).not.toHaveBeenCalled();
  });

  it("silently accepts honeypot submissions without sending email", async () => {
    const response = await POST(
      makeRequest({ ...validPayload, company_website: "https://spambot.example" }),
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.status).toBe("success");
    expect(sendNotification).not.toHaveBeenCalled();
    expect(sendConfirmation).not.toHaveBeenCalled();
  });

  it("returns 502, not success, when the provider rejects the notification", async () => {
    sendNotification.mockResolvedValueOnce({
      ok: false,
      reason: "provider_error",
      detail: "validation_error: The domain is not verified.",
    });
    const response = await POST(makeRequest(validPayload));
    const json = await response.json();
    expect(response.status).toBe(502);
    expect(json.status).toBe("error");
    expect(json.message).toContain("strawapp.ai@gmail.com");
    expect(sendConfirmation).not.toHaveBeenCalled();
  });

  it("returns 503 when email delivery is not configured", async () => {
    sendNotification.mockResolvedValueOnce({
      ok: false,
      reason: "not_configured",
      detail: "RESEND_API_KEY or RESEND_FROM_EMAIL is not configured.",
    });
    const response = await POST(makeRequest(validPayload));
    expect(response.status).toBe(503);
    expect((await response.json()).status).toBe("error");
  });

  it("keeps the request successful when only the confirmation fails, and logs it", async () => {
    sendConfirmation.mockResolvedValueOnce({
      ok: false,
      reason: "provider_error",
      detail: "rate_limit_exceeded: slow down",
    });
    const response = await POST(makeRequest(validPayload));
    const json = await response.json();
    expect(response.status).toBe(200);
    expect(json.status).toBe("success");
    expect(json.confirmationSent).toBe(false);
    expect(sendNotification).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining("confirmation failed"),
      expect.objectContaining({ reason: "provider_error" }),
    );
  });

  it("rate limits repeated requests from the same client", async () => {
    const ip = "9.9.9.9";
    let last;
    for (let i = 0; i < 6; i += 1) {
      last = await POST(makeRequest(validPayload, ip));
    }
    expect(last!.status).toBe(429);
  });
});
