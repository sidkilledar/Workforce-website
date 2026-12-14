import { z } from "zod";
import { demoIndustries, hourlyEmployeeBands } from "@/lib/site-config";

const industrySlugs = demoIndustries.map((industry) => industry.value) as [
  string,
  ...string[],
];

export const demoRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(120, "Name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email.")
    .email("Enter a valid email address."),
  company: z
    .string()
    .trim()
    .min(2, "Enter your organization name.")
    .max(160, "Organization name is too long."),
  industry: z.enum(industrySlugs, { message: "Choose your organization type." }),
  // Optional context. "" is the "not answered" value from an unset field.
  workflowExample: z
    .string()
    .trim()
    .max(600, "Keep this under 600 characters.")
    .optional()
    .or(z.literal("")),
  hourlyEmployees: z.enum(hourlyEmployeeBands).optional().or(z.literal("")),
  currentTools: z
    .string()
    .trim()
    .max(300, "Keep this under 300 characters.")
    .optional()
    .or(z.literal("")),
  consent: z
    .boolean()
    .refine((value) => value === true, "Please confirm to continue."),
  // Honeypot field — real users never fill this in. Left unvalidated so a
  // filled value doesn't surface as a form error; the API route uses it to
  // silently drop bot submissions instead.
  company_website: z.string().optional().or(z.literal("")),
});

export type DemoRequestInput = z.infer<typeof demoRequestSchema>;

// Form state allows an unanswered organization type before submission.
export type DemoFormValues = Omit<DemoRequestInput, "industry"> & {
  industry: DemoRequestInput["industry"] | "";
};

/**
 * Returns a safe external URL from configuration, or null when it is unset or
 * unusable. Only https URLs without embedded credentials pass.
 */
function parseHttpsUrl(raw: string | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || !url.hostname) {
      return null;
    }
    return url.toString();
  } catch {
    return null;
  }
}

/** Scheduling page (Calendly, Cal.com, ...) from DEMO_BOOKING_URL; hidden when unset or unsafe. */
export const parseBookingUrl = parseHttpsUrl;

/** Customer app URL (NEXT_PUBLIC_APP_URL); the header login link needs it. */
export const parseAppUrl = parseHttpsUrl;

export const demoRequestDefaultValues: DemoFormValues = {
  name: "",
  email: "",
  company: "",
  industry: "",
  hourlyEmployees: "",
  currentTools: "",
  workflowExample: "",
  consent: false,
  company_website: "",
};
