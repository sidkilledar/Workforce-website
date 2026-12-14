import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";
import { DemoForm } from "@/components/site/DemoForm";
import { isEmailDeliveryConfigured } from "@/lib/email";
import { parseBookingUrl } from "@/lib/validation";
import { contactMailto, siteConfig } from "@/lib/site-config";
import "./demo.css";

export const metadata: Metadata = buildMetadata({
  title: "Request a demo",
  description:
    "Tell us about your operation. We'll email you to arrange a walkthrough of Straw, your AI assistant manager for staffing, communication, inventory, forecasting, and tasks.",
  path: "/demo",
});

// Evaluated per request so email configuration changes don't need a rebuild.
export const dynamic = "force-dynamic";

const steps = [
  ["You tell us about your operation", "Share your organization and, if you like, the work you'd want help with."],
  ["We email you", "We reply from our inbox to arrange a walkthrough that suits you."],
  ["A walkthrough on your operation", "We look at how your team works today and how Straw would fit, including your current tools."],
];

export default function DemoPage() {
  // Without a verified email sender the form could not deliver, so offer
  // direct email instead of a form that fails.
  const formAvailable = isEmailDeliveryConfigured();
  // Optional scheduling page. Only a valid https URL is ever rendered.
  const bookingUrl = parseBookingUrl(process.env.DEMO_BOOKING_URL);
  const scheduleLink = bookingUrl ? (
    <a
      className="straw-button"
      href={bookingUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      Schedule a meeting
    </a>
  ) : null;

  return (
    <div className="straw-booking">
      <div className="straw-booking-grid">
        <div>
          <p className="straw-booking-eyebrow">Request a demo</p>
          <h1>See Straw work around your operation.</h1>
          <p className="straw-booking-lede">
            Tell us about your operation. We&apos;ll email you to arrange a
            walkthrough.
          </p>
          {formAvailable ? (
            <>
              <DemoForm bookingUrl={bookingUrl} />
              <p className="straw-note">
                Prefer email?{" "}
                <a className="straw-inline-link" href={contactMailto.demoHref}>
                  Email us at {siteConfig.email}
                </a>
              </p>
            </>
          ) : (
            <div className="straw-confirmation">
              <h2>Email us for a demo</h2>
              <p>
                Write to {siteConfig.email} with your organization and what
                you&apos;d like help with, and we&apos;ll reply to arrange a
                walkthrough.
              </p>
              {scheduleLink}
              <a
                className={bookingUrl ? "straw-link-button" : "straw-button"}
                href={contactMailto.demoHref}
              >
                Email us for a demo
              </a>
            </div>
          )}
        </div>
        <aside className="straw-aside">
          <h2>What happens next</h2>
          <ol>
            {steps.map(([title, body], i) => (
              <li key={title}>
                <span>0{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
