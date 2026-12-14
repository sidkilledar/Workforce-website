"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  demoRequestDefaultValues,
  demoRequestSchema,
  type DemoFormValues as DemoRequestInput,
} from "@/lib/validation";
import { contactMailto, hourlyEmployeeBands, siteConfig } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";

type FieldErrors = Partial<Record<keyof DemoRequestInput, string>>;

type SubmitState = "idle" | "submitting" | "success" | "error";

const inputClasses = "straw-input";

const labelClasses = "straw-label";

// Values match the existing industry slugs so the API shape is unchanged.
const organizationTypes = [
  { value: "restaurant-groups", label: "Restaurants and cafés" },
  { value: "catering", label: "Catering and events" },
  { value: "campus-sports", label: "Campus departments and recreation" },
  { value: "other", label: "Other" },
] as const;

export function DemoForm({ bookingUrl }: { bookingUrl?: string | null }) {
  const [values, setValues] = useState<DemoRequestInput>(
    demoRequestDefaultValues,
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitState>("idle");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const hasStartedRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const successHeadingRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLParagraphElement>(null);
  // Synchronous guard: state updates are async, so a fast double click or
  // Enter-then-click could otherwise fire two requests.
  const inFlightRef = useRef(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  // Focus the first invalid field after validation fails — client-side or
  // server-side — so keyboard/screen-reader users land where the problem is
  // instead of an unchanged focus position.
  useEffect(() => {
    const firstErrorKey = Object.keys(errors)[0];
    if (!firstErrorKey || !formRef.current) return;
    const field = formRef.current.elements.namedItem(
      firstErrorKey,
    ) as HTMLElement | null;
    field?.focus();
  }, [errors]);

  // Move focus to the confirmation heading on success, so screen-reader
  // users hear the outcome rather than nothing changing.
  useEffect(() => {
    if (status === "success") successHeadingRef.current?.focus();
  }, [status]);

  // Same for a delivery failure with no field to point at.
  useEffect(() => {
    if (status === "error" && serverMessage && Object.keys(errors).length === 0) {
      alertRef.current?.focus();
    }
  }, [status, serverMessage, errors]);

  function updateField<K extends keyof DemoRequestInput>(
    key: K,
    value: DemoRequestInput[K],
  ) {
    if (!hasStartedRef.current) {
      hasStartedRef.current = true;
      trackEvent("demo_form_start");
    }
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlightRef.current) return;
    setErrors({});
    setServerMessage(null);

    const parsed = demoRequestSchema.safeParse(values);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof DemoRequestInput | undefined;
        if (key && !fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setErrors(fieldErrors);
      return;
    }

    inFlightRef.current = true;
    setStatus("submitting");

    try {
      const response = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const payload = await response.json().catch(() => null);

      if (response.status === 429) {
        setStatus("error");
        setServerMessage(
          payload?.message ??
            "You've submitted a few requests already. Please try again shortly.",
        );
        trackEvent("demo_form_submit_error", { reason: "rate_limited" });
        return;
      }

      if (!response.ok) {
        if (payload?.fieldErrors) {
          setErrors(payload.fieldErrors);
        }
        setStatus("error");
        setServerMessage(
          payload?.message ??
            `Something went wrong submitting your request. Please try again, or email us at ${siteConfig.email}.`,
        );
        trackEvent("demo_form_submit_error", { reason: "server_error" });
        return;
      }

      setConfirmationSent(payload?.confirmationSent === true);
      setStatus("success");
      trackEvent("demo_form_complete");
    } catch {
      setStatus("error");
      setServerMessage(
        `We couldn't reach the server. Your details are still here, so you can try again, or email us at ${siteConfig.email}.`,
      );
      trackEvent("demo_form_submit_error", { reason: "network_error" });
    } finally {
      inFlightRef.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className="straw-confirmation" role="status">
        <h2 ref={successHeadingRef} tabIndex={-1}>
          Request received
        </h2>
        <p>
          Thanks. We&apos;ll email you at <strong>{values.email}</strong> to
          arrange a walkthrough. This is a request, not a scheduled meeting.
        </p>
        <p className="straw-note">
          {confirmationSent
            ? "A confirmation is on its way to your inbox."
            : `We couldn't send a confirmation email, but your request reached us. Questions? Write to ${siteConfig.email}.`}
        </p>
        {bookingUrl ? (
          <>
            <p>Prefer to pick a time yourself?</p>
            <a
              className="straw-button"
              href={bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Schedule a meeting
            </a>
          </>
        ) : null}
        <a className="straw-link-button" href={contactMailto.href}>
          Email us instead: {siteConfig.email}
        </a>
      </div>
    );
  }

  return (
    <div className="straw-form-surface">
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        className="straw-form"
      >
        <fieldset className="straw-fieldset">
          <legend>About you and your operation</legend>
          <div className="straw-grid">
            <Field label="Full name *" htmlFor="name" error={errors.name}>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                className={inputClasses}
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
            </Field>

            <Field label="Email *" htmlFor="email" error={errors.email}>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className={inputClasses}
                value={values.email}
                onChange={(event) => updateField("email", event.target.value)}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
            </Field>

            <Field label="Organization *" htmlFor="company" error={errors.company}>
              <input
                id="company"
                name="company"
                required
                autoComplete="organization"
                className={inputClasses}
                value={values.company}
                onChange={(event) => updateField("company", event.target.value)}
                aria-invalid={Boolean(errors.company)}
                aria-describedby={errors.company ? "company-error" : undefined}
              />
            </Field>

            <Field
              label="Organization type *"
              htmlFor="industry"
              error={errors.industry}
            >
              <select
                id="industry"
                name="industry"
                required
                aria-invalid={Boolean(errors.industry)}
                aria-describedby={errors.industry ? "industry-error" : undefined}
                className={inputClasses}
                value={values.industry}
                onChange={(event) =>
                  updateField(
                    "industry",
                    event.target.value as DemoRequestInput["industry"],
                  )
                }
              >
                <option value="">Select a type</option>
                {organizationTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset className="straw-fieldset">
          <legend>Optional context</legend>
          <Field
            label="What would you like Straw to help with?"
            htmlFor="workflowExample"
            error={errors.workflowExample}
          >
            <textarea
              id="workflowExample"
              name="workflowExample"
              rows={4}
              className={inputClasses}
              placeholder="A recurring task, a handoff that slips, a question you answer every day…"
              value={values.workflowExample}
              onChange={(event) =>
                updateField("workflowExample", event.target.value)
              }
              aria-invalid={Boolean(errors.workflowExample)}
              aria-describedby={
                errors.workflowExample
                  ? "workflowExample-error workflowExample-helper"
                  : "workflowExample-helper"
              }
            />
            <p id="workflowExample-helper" className="straw-helper">
              A few sentences are enough. Please don&apos;t include sensitive
              employee information.
            </p>
          </Field>

          <div className="straw-grid">
            <Field
              label="Team size"
              htmlFor="hourlyEmployees"
              error={errors.hourlyEmployees}
            >
              <select
                id="hourlyEmployees"
                name="hourlyEmployees"
                aria-invalid={Boolean(errors.hourlyEmployees)}
                aria-describedby={
                  errors.hourlyEmployees ? "hourlyEmployees-error" : undefined
                }
                className={inputClasses}
                value={values.hourlyEmployees}
                onChange={(event) =>
                  updateField(
                    "hourlyEmployees",
                    event.target.value as DemoRequestInput["hourlyEmployees"],
                  )
                }
              >
                <option value="">Select a range</option>
                {hourlyEmployeeBands.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Current tools"
              htmlFor="currentTools"
              error={errors.currentTools}
            >
              <input
                id="currentTools"
                name="currentTools"
                className={inputClasses}
                placeholder="Scheduling software, spreadsheets, POS…"
                value={values.currentTools}
                onChange={(event) =>
                  updateField("currentTools", event.target.value)
                }
                aria-invalid={Boolean(errors.currentTools)}
                aria-describedby={
                  errors.currentTools ? "currentTools-error" : undefined
                }
              />
            </Field>
          </div>
        </fieldset>

        {/* Honeypot field — hidden from real users, only bots fill this in. */}
        <div className="straw-honeypot" aria-hidden="true">
          <label htmlFor="company_website">Company website</label>
          <input
            id="company_website"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            value={values.company_website}
            onChange={(event) =>
              updateField("company_website", event.target.value)
            }
          />
        </div>

        <div className="straw-consent">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            required
            checked={values.consent}
            onChange={(event) => updateField("consent", event.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? "consent-error" : undefined}
          />
          <label
            htmlFor="consent"
          >
            I agree to be contacted about Straw by email and have read the{" "}
            <Link
              href="/legal/privacy"
            >
              Privacy Policy
            </Link>
            .
          </label>
        </div>
        {errors.consent && (
          <p
            id="consent-error"
            className="straw-error"
          >
            {errors.consent}
          </p>
        )}

        {status === "error" && serverMessage && (
          <p
            ref={alertRef}
            tabIndex={-1}
            role="alert"
            className="straw-alert"
          >
            {serverMessage}
          </p>
        )}

        <button
          type="submit"
          className="straw-submit"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? "Sending…" : "Request a demo"}
        </button>

        <p className="straw-note">
          Fields marked * are required. We&apos;ll use this to prepare your
          walkthrough and email you to arrange it.
        </p>
      </form>
    </div>
  );
}

function Field({
  label,
  htmlFor,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className={labelClasses}>
        {label}
      </label>
      <div className="straw-control">{children}</div>
      {error && (
        <p
          id={`${htmlFor}-error`}
          className="straw-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
