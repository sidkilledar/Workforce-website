import { NextResponse, type NextRequest } from "next/server";
import { demoRequestSchema } from "@/lib/validation";
import { checkRateLimit } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";
import { sendDemoRequestConfirmation, sendDemoRequestNotification } from "@/lib/email";

export const runtime = "nodejs";

function getClientIdentifier(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest) {
  const identifier = getClientIdentifier(request);
  const rateLimit = checkRateLimit(identifier);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        status: "rate_limited",
        message: "You've submitted a few requests already. Please try again shortly.",
      },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { status: "invalid", message: "Malformed request body." },
      { status: 400 },
    );
  }

  const parsed = demoRequestSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      { status: "invalid", message: "Please check the form and try again.", fieldErrors },
      { status: 400 },
    );
  }

  // Honeypot: silently accept the submission without sending anything.
  if (parsed.data.company_website) {
    return NextResponse.json({ status: "success" }, { status: 200 });
  }

  // The sales notification is the request itself: success is reported only
  // once the email provider has accepted it.
  const notification = await sendDemoRequestNotification(parsed.data);
  if (!notification.ok) {
    console.error("Demo request notification failed", {
      reason: notification.reason,
      detail: notification.detail,
    });
    return NextResponse.json(
      {
        status: "error",
        message: `We couldn't send your request. Your details are still in the form, so you can try again, or email us at ${siteConfig.email}.`,
      },
      { status: notification.reason === "not_configured" ? 503 : 502 },
    );
  }

  // The prospect confirmation is a courtesy. If it fails the request is
  // already safely with us, so keep the success and log the failure.
  const confirmation = await sendDemoRequestConfirmation(parsed.data);
  if (!confirmation.ok) {
    console.error("Demo request confirmation failed (request was delivered)", {
      reason: confirmation.reason,
      detail: confirmation.detail,
    });
  }

  return NextResponse.json(
    { status: "success", confirmationSent: confirmation.ok },
    { status: 200 },
  );
}
